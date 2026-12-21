// Loads the AnomaPay SDK in the browser.
//
// The published package drags a large native/wasm tree (and viem) into any
// bundler, which makes a static build heavy and fragile. For this demo we load
// the same published version from a CDN at runtime. The functions Sitr uses —
// keyring creation, public keys, pay-address encode/decode/validate — are pure
// JavaScript and need no proving backend.
export type SitrSdk = {
  createUserKeyring: (seed?: Uint8Array) => unknown;
  getUserPublicKeysFromKeyring: (keyring: unknown) => unknown;
  encodePayAddress: (keys: unknown) => string;
  decodePayAddress: (address: string) => unknown;
  isValidPayAddress: (address: unknown) => boolean;
};

const CDN_URL = 'https://esm.sh/@anomaorg/anoma-app-sdk@2.0.1';

let cached: Promise<SitrSdk> | null = null;

export function loadSdk(): Promise<SitrSdk> {
  if (!cached) {
    cached = import(/* @vite-ignore */ CDN_URL).then((m) => m as unknown as SitrSdk);
  }
  return cached;
}
