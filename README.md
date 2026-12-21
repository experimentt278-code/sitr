# Sitr : سِتر

Private payments for Arabic speakers. A five-screen, Arabic-first (RTL) onboarding layer for
[AnomaPay](https://anomapay.app), built for the **BNB Chain Privacy Hackathon**, AnomaPay track
("Onchain Privacy Made Easy").

Live: https://experimentt278-code.github.io/sitr/

## What this is, honestly

Sitr is a contest entry, not a product. It does exactly three things, and it does them for real:

1. **Account** : creates a user keyring in the browser and derives a real AnomaPay Pay Address
   (152-character base58), deterministically from a 32-byte seed kept in local storage. Pressing
   "new address" creates a fresh one.
2. **What the chain sees** : a side-by-side explanation of a transparent ERC-20 transfer versus a
   shielded transfer through AnomaPay, including the part most explainers skip: deposits (mint) and
   withdrawals (burn) stay visible on chain. What is hidden is what happens inside the pool.
3. **Tools** : a small diagnostics utility: validate a Pay Address, and probe the two endpoints the
   SDK documentation names (`backend.anoma.money`, `indexer.anoma.money`) to see whether they answer
   from your machine.

It does **not** send, receive, hold or withdraw funds, and it does not pretend to.

## Why it stops where it stops

Verified against `@anomaorg/anoma-app-sdk` 2.0.1 (published 25 Nov 2026, Apache-2.0):

- Keyring creation, public keys and Pay Address derivation work offline, with no credential.
- `initSdk()` (the WASM core) does not initialise outside a browser: it fetches the module and Node's
  fetch refuses a file URL. In a browser it is expected to work; it is not exercised by this build.
- The published package exports **no HTTP clients**. Its own build guide imports `TransferBackendClient`
  and `IndexerClient`; neither exists in 2.0.1, and the README of the upstream repository imports from a
  different package name with subpath exports. Balance reads, mint, transfer and burn therefore cannot be
  called with the published package.
- The documented hosts `backend.anoma.money` and `indexer.anoma.money` do not resolve from our side
  (reproduced with `dig` and with two independent HTTP clients). The diagnostics page lets anyone
  re-check this from their own network.
- The upstream issue asking how a third-party app should reach the proving backend and indexer:
  https://github.com/anoma/anoma-app-sdk/issues/89

That is the whole reason the entry is an onboarding layer with a working cryptographic component
rather than a payment app.

## Build

```bash
npm install
npm run dev          # local dev server
npx vite build       # static build in dist/
```

The app loads the published SDK at runtime from `https://esm.sh/@anomaorg/anoma-app-sdk@2.0.1`
(see `src/sdk.ts`). Bundling the package locally pulls viem and a large native tree into the static
build; the functions used here are pure JavaScript, so the CDN import keeps the build small and the
dependency surface visible. If the CDN is unreachable, the account screen simply will not create an
address : it fails visibly rather than inventing one.

## Layout

```
src/App.tsx   the four screens, Arabic and English strings
src/sdk.ts    runtime loader for the published SDK
src/sitr.css  RTL-first styling
```

## Credits

AnomaPay by Heliax. Sitr is an independent, unaffiliated entry for the hackathon's AnomaPay track.

## Judge hub

- Live app: https://experimentt278-code.github.io/sitr/
- Arabic integration guide: [ar-integration-guide.md](ar-integration-guide.md)
- Evidence for the backend gap: [docs/evidence.md](docs/evidence.md)
- Open question to the SDK maintainers: https://github.com/anoma/anoma-app-sdk/issues/89

## What works, and what does not

Works, in the browser, today: AnomaPay keyring creation (`createUserKeyring`), pay-address derivation (`getUserPublicKeysFromKeyring` + `encodePayAddress`), pay-address validation (`isValidPayAddress`), a side-by-side explainer of what the chain sees in a normal transfer versus the shielded pool, and a live check of the documented hosts.

Does not work, and is not simulated: any transfer, balance read, deposit or withdrawal. The published SDK 2.0.1 has no backend client and the documented hosts do not resolve. Details and reproduction steps are in [docs/evidence.md](docs/evidence.md).

A keyring is not a funded account. The key is stored in this browser's `localStorage` under `sitr:seed` and is never sent to a server.

## Repository layout and how to build it

The repository root holds the built site that GitHub Pages serves (`index.html` plus the hashed bundle). The source is in `src/`.

```bash
git clone https://github.com/experimentt278-code/sitr
cd sitr
npm install
npm run build      # outputs to dist/
npx vite preview   # or serve dist/ with any static server
```

If `npm run build` stops on the TypeScript step, `npx vite build --base=./` produces the same bundle; that is the command the deployed build came from.

- `src/App.tsx` : the four screens (account, what the chain sees, tools, what works), Arabic first, English toggle.
- `src/sdk.ts` : loads `@anomaorg/anoma-app-sdk@2.0.1` at runtime from esm.sh, because bundling the package pulls a large native tree into a static build.
- `src/sitr.css` : the styles.
- `index.html` : the static summary a reader without JavaScript sees, plus the app mount.
- `ar-integration-guide.md` : the Arabic integration guide, written from what we actually ran.
- `docs/evidence.md` : the reproduction commands behind the backend gap.
- `sitr-pitch.mp4` : the 75-second walkthrough, also at https://experimentt278-code.github.io/sitr/sitr-pitch.mp4
