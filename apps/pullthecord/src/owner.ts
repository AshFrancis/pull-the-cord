import { engineAddress, type Flyby, openFlyby } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { GATEWAY } from "../../gateway.ts";
import { keysFor } from "../../lent.ts";
import { Trip } from "./trip.ts";

const $ = (id: string) => document.getElementById(id)!;
const say = (text: string) => { $("notice").textContent = text; };

const contracts = await (await fetch("/app.json")).json();
// Only the session that `deploy.ts` made this page for, whatever answers at the gateway's address.
const flyby = await openFlyby(GATEWAY, { expect: contracts }).catch((e) => void console.warn(e));
const { owner, player } = await Promise.resolve(contracts.home).then(keysFor).catch((e) => {
  say(whyNot(e));
  throw e;
});
// What the page does without a session needs only to know where Stellar is.
const trip = new Trip(flyby ?? ({ status: contracts, wallet() {} } as unknown as Flyby), contracts, owner, player);
// Its events reach the page this way. It also says which block is the newest, so a call after a pause needs no trip to ask.
flyby?.follow({ contracts: [engineAddress(contracts.app)], take() {} });

const AT_HOME = "Set up the game to begin.";
const LENT = "Send the thief the link, then start a round.";
const SECONDS = 20;

function enable(ids: string[]) {
  for (const b of document.querySelectorAll<HTMLButtonElement>("button:not(#share)")) able(b, ids.includes(b.id));
}
const away = ["start", "commit", "home", "unseat"];
function on(id: string, doing: string, work: () => Promise<unknown>, next: string[]) {
  $(id).addEventListener("click", async () => {
    if ($(id).ariaDisabled === "true") return;
    enable([]);
    say(doing);
    try {
      await work();
      say(next === away ? LENT : next.length ? AT_HOME : "");
      enable(next);
    } catch (e) {
      say(whyNot(e));
      enable(id === "over" ? ["over", "home"] : away);
    }
  });
}
const show = async () => { $("here").textContent = String(await trip.here()); };

// Calls go one at a time, in the order pressed.
let line: Promise<unknown> = Promise.resolve();
const queue = (work: () => Promise<unknown>) => {
  const done = line.then(work);
  line = done.catch(() => {});
  return done;
};
let live = false, clock = 0, reading = false;

const link = () => `${location.origin}${location.pathname}?table=${trip.delegation}`;
$("share").addEventListener("click", async () => {
  if (navigator.share) return navigator.share({ title: "Pull the Cord", url: link() }).catch(() => {});
  await navigator.clipboard.writeText(link()).then(() => say("Link copied."), () => say(link()));
});

// What the thief's phone does reaches this one by reading the round.
setInterval(async () => {
  if (reading || trip.delegation === undefined) return;
  reading = true;
  try {
    const [seated, round] = await Promise.all([trip.seated(), trip.round()]);
    $("invite").hidden = false;
    $("seat").textContent = seated ? "The thief is in." : "Waiting for the thief.";
    $("loot").textContent = String(round?.loot ?? 0);
    $("hand").textContent = live && round?.reaching ? "MAGNET ON" : "";
  } catch (e) {
    console.warn(e);
  } finally {
    reading = false;
  }
}, 250);

async function end(pulled: boolean) {
  if (!live) return;
  live = false;
  $("hand").textContent = "";
  clearInterval(clock);
  enable([]);
  try {
    await queue(() => trip.settle(pulled));
    const r = await trip.round();
    await show();
    say(r?.caught ? "Caught! The owner wins the round."
      : pulled ? `Too early. The thief keeps ${r?.loot}.` : `Time. The thief keeps ${r?.loot}.`);
  } catch (e) {
    say(whyNot(e));
  }
  enable(away);
}

$("start").addEventListener("click", async () => {
  if ($("start").ariaDisabled === "true") return;
  enable([]);
  try {
    if (!(await trip.seated())) {
      say("The thief hasn't joined yet. Send the link first.");
      return enable(away);
    }
    await queue(trip.start);
    $("loot").textContent = "0";
    live = true;
    let left = SECONDS;
    $("time").textContent = String(left);
    clock = setInterval(() => {
      $("time").textContent = String(--left);
      if (left <= 0) end(false);
    }, 1000);
    say("Pull while the magnet is on.");
    enable(["pull"]);
  } catch (e) {
    say(whyNot(e));
    enable(away);
  }
});

// pointerdown, so it counts the moment the finger lands.
$("pull").addEventListener("pointerdown", () => { if ($("pull").ariaDisabled !== "true") end(true); });

on("over", "Setting up. Stellar takes about 10 seconds.", async () => {
  if (!(await trip.resume().catch(console.warn))) {
    await trip.prepare();
    await trip.handOver();
  }
  await show();
}, away);
on("unseat", "Freeing the thief's seat", () => queue(trip.unseat), away);
on("commit", "Saving to Stellar", async () => {
  $("there").textContent = String(await trip.commit());
}, away);
on("home", "Closing the game", async () => {
  $("there").textContent = String(await trip.bringHome());
  $("here").textContent = "–";
  trip.delegation = undefined;
  $("invite").hidden = true;
}, flyby ? ["over"] : []);

say("Looking for your game");
try {
  const { away: isLent, asked } = await trip.loan();
  // An account that is new has none.
  await trip.there().then((count) => { $("there").textContent = String(count); }, console.warn);
  if (flyby && isLent && !asked && await trip.resume().catch(console.warn)) {
    await show();
    say(LENT);
    enable(away);
  } else if (isLent) {
    say(`${flyby ? "The session doesn't have your game ready" : "Can't reach the session"}. Bring your game home, which takes about an hour if the session doesn't answer.`);
    enable(["home"]);
  } else if (flyby) {
    say(AT_HOME);
    enable(["over"]);
  } else say("Can't reach the session. Start it, then reload the page.");
} catch (e) {
  say(whyNot(e));
  enable(["home"]);
}
