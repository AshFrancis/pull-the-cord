# Pull the Cord

A two-player game on one screen, built on Flyby (Stellar testnet).
The thief holds Grab to take coins. The owner gets one pull of the cord.
Pull while the hand is in and the thief is caught. Otherwise the thief banks the loot.

## Run

Needs Node 22.18+, Rust with the wasm32v1-none target, and Stellar CLI 30+.

    npm install
    npm run setup && npm run contracts && npm run dev

Then open port 5180. Test money only. The session is an unaudited testnet prototype.
