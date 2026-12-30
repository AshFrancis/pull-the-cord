# Pull the Cord

A raccoon is robbing the safe and granny holds the trap cord. Built on Flyby (Stellar testnet).

**Play:** https://pullthecord-flyby.vercel.app

## How to play

- **The owner** has 20 seconds and 3 pulls. Pulling while the magnet is on catches the thief. A miss costs one pull.
- **The thief** holds the button to take coins. After letting go the magnet stays hot. Pressing again while it is hot loses the bag.
- A thief who is not caught banks the loot.

Play against a bot (Easy, Medium or Hard), or choose **Two players** and send the link to a second phone.

## What is saved to Stellar

The thief's banked total is saved to a contract on Stellar testnet after each round. Grabs and pulls happen on the Flyby session.

## Run

Needs Node 22.18+, Rust with the wasm32v1-none target, and Stellar CLI 30+.

    npm install
    npm run setup && npm run contracts && npm run dev

Then open port 5180. Test money only. The session is an unaudited testnet prototype.
