# Evidence: why Sitr cannot make a live transfer

Everything here was observed on 20 December 2026 and re-checked from the live app itself (the Tools tab runs the host check in your browser).

## What we used

- Package: `@anomaorg/anoma-app-sdk`, version **2.0.1**, published 25 November 2026, licence Apache-2.0.
- Docs read: `docs.anoma.net/anoma-pay-introduction`, `/transfers`, `/anoma-pay-architecture`, `/key-management`, `/build-simple-app`, `/api-clients`.

## 1. The published package has no backend client

The build guide imports clients that the published package does not export:

```
import { TransferBackendClient, IndexerClient } from '@anomaorg/anoma-app-sdk';
```

Reproduce:

```bash
npm pack @anomaorg/anoma-app-sdk@2.0.1
tar -xzf anomaorg-anoma-app-sdk-2.0.1.tgz
node -e "const m=require('./package/dist/index.js'); console.log(Object.keys(m).sort().join('\n'))"
```

Observed: the export list contains the offline cryptographic helpers (`createUserKeyring`, `getUserPublicKeysFromKeyring`, `encodePayAddress`, `decodePayAddress`, `isValidPayAddress`) and **no** `TransferBackendClient`, no `IndexerClient`, no HTTP client of any kind. The GitHub README also imports from a different package name (`@anomaorg/anoma-pay-sdk`, with subpaths), which does not match what the build guide tells you to install.

## 2. The documented hosts do not resolve

```bash
getent hosts backend.anoma.money
getent hosts indexer.anoma.money
```

Observed on 20 December 2026: no address for either host. In the browser, `fetch()` to both ends in a network error, which is what the Tools tab reports as "no response".

## 3. `initSdk()` cannot run outside a browser

Calling `initSdk()` in Node fails with `fetch failed`, caused by a file-URL fetch that the runtime does not implement. Passing the wasm bytes directly also fails. This is why the app loads the published package in the browser at runtime and uses only the pure-JavaScript helpers.

## What this means for the entry

- Keyring creation, pay-address derivation and address validation are real, run in the browser, and need no backend. They are what Sitr ships.
- Balance reads, mint, transfer, burn and any funded demo need the missing backend client and the missing hosts. Sitr does not fake them. There is no "payment sent" state anywhere in the app.

## Re-check before judging

If Heliax publishes a client export or brings the hosts up before the hackathon closes on 15 January 2027, this section is out of date. Re-run the three commands above; the third one changes fastest. The open question we filed is https://github.com/anoma/anoma-app-sdk/issues/89.
