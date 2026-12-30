// A thief that plays by itself, with its own key and only the thief's calls.
import { engineAddress, gas, run } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { fund } from "../../storage.ts";
import { Counter } from "./pullthecord.ts";
import type { Trip } from "./trip.ts";

const { join, grab, letGo, round } = Counter.v0_1;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function addBot(trip: Trip, queue: (work: () => Promise<unknown>) => Promise<unknown>, say: (text: string) => void) {
  const button = document.createElement("button");
  button.id = "bot";
  button.textContent = "Play vs bot";
  able(button, false);
  document.getElementById("start")!.before(button);
  let turn = 0;
  document.getElementById("unseat")!.addEventListener("click", () => turn++);

  button.addEventListener("click", async () => {
    if (button.ariaDisabled === "true" || trip.delegation === undefined) return;
    const mine = ++turn;
    const delegation = trip.delegation;
    say("The bot is taking the thief's seat");
    try {
      const player = trip.flyby.wallet(crypto.getRandomValues(new Uint8Array(32)));
      const address = engineAddress(trip.contracts.app);
      const call = (method: typeof grab) => run(player, method.invocation(address, gas(), { delegation }));
      const live = async () => {
        const now = (await round.view({ client: trip.flyby.client, address, args: { delegation } })).value;
        return Boolean(now && !now.over);
      };
      await fund(trip.flyby, player.account.address);
      await queue(trip.unseat);
      await call(join);
      say("The bot is in. Start the round.");

      while (mine === turn && trip.delegation === delegation) {
        try {
          if (!(await live())) { await wait(300); continue; }
          await wait(300 + Math.random() * 1500);
          // A quick tap now and then, to fool the owner.
          const until = Date.now() + (Math.random() < 0.3 ? 100 : 500 + Math.random() * 2000);
          do { await call(grab); await wait(250); } while (Date.now() < until);
          // The bot knows better than to press while the magnet is hot.
          await wait(2000);
          await call(letGo);
        } catch {
          // The round ended under it.
          await wait(300);
        }
      }
    } catch (e) {
      say(whyNot(e));
    }
  });
}
