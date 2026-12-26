# FatBAG Turtle Race v2

Free playable turtle racing demo, rebuilt from FbgChuks/FBGracingcircuit.

## What's new
- Free practice race without a wallet, demo coins, clear odds and payout before racing
- Multi-wallet connect: EIP-6963 discovery plus injected providers (MetaMask, Coinbase Wallet, Trust Wallet, Rabby, OKX and other browser wallets)
- Wallet bar shows account, network, native balance, disconnect, and Switch to Core (adds Core Blockchain Mainnet if missing)
- Graceful no-wallet message, practice still works
- Countdown lights, animated lanes, photo-finish pause, winner highlight
- Optional WebAudio sound toggle, race history and local leaderboard in localStorage
- Provably-fair demo: pre-race SHA-256 seed hash, seed revealed after
- Mobile responsive, favicon and share meta

## Run locally
```bash
cd FBGracingcircuit-v2
python3 -m http.server 8000
```
Open http://localhost:8000

Wallet detection needs a browser with a wallet extension, or a wallet app browser. `file://` may limit wallet injection, use the local server.

## Safety
Demo only. No real money, no smart contract, no betting. Connecting only reads address, network and balance. Never share a recovery phrase. Any real-money version needs contract audit and gambling-law review by country first.
