// A link with ?table= is the thief's phone. Without it, this is the owner's.
const table = new URLSearchParams(location.search).get("table");
document.body.dataset.role = table ? "thief" : "owner";
await (table ? import("./thief.ts") : import("./owner.ts"));
