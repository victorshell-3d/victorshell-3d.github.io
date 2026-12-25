export {};

declare global {
  interface Window {
    /** Optional marker injected during static prerendering. */
    __PRERENDER_INJECTED?: boolean;
    /** Legacy WebKit AudioContext constructor fallback for Safari. */
    webkitAudioContext?: typeof AudioContext;
  }
}
