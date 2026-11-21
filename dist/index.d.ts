import { ComponentOptionsMixin } from 'vue';
import { ComponentProvideOptions } from 'vue';
import { DefineComponent } from 'vue';
import { PublicProps } from 'vue';

export declare interface CaptchalaProps {
    appKey: string;
    product?: 'popup' | 'float' | 'embed' | 'bind';
    action?: string;
    lang?: string;
    /** Element selector or HTMLElement to bind to (only for product="bind") */
    bindTo?: string | HTMLElement;
    /**
     * One-time server_token issued by your backend via POST /v1/server/challenge/issue
     * (with X-App-Key + X-App-Secret). If your captcha app has
     * `server_token_required=true`, this prop is mandatory.
     * Recommended for production: prevents anyone with the public app_key
     * from farming out captchas to human-solver farms.
     */
    serverToken?: string;
    /**
     * Optional: called when the current `serverToken` is rejected
     * (server_token_invalid / exhausted / app_mismatch / binding_mismatch).
     * Return a new token to retry once, or null to surface the error.
     * If not provided, the SDK does not auto-retry — @error fires immediately.
     */
    onServerTokenExpired?: () => Promise<string | null> | string | null;
    /** Theme: preset string or { custom: { brightness: 'light'|'dark'|'system', ... } }. */
    theme?: any;
    /**
     * Set by `@expired="..."` (or passed as a prop). Called once when the pass token
     * of the last success expires before it was used. With a listener the widget stays
     * as it is (no @error): show your own message and call `reset()` then `verify()` on
     * the component. Without one the SDK behaves as before (the bar shows
     * "Verification expired"; @error fires once).
     */
    onExpired?: () => void;
}

export declare interface CaptchalaResult {
    token: string;
    type: string;
    action: string;
    offline?: boolean;
    clientOnly?: boolean;
}

declare const _default: DefineComponent<CaptchalaProps, {
verify: () => any;
reset: () => any;
destroy: () => any;
bindTo: (selector: string | HTMLElement) => any;
setLang: (lang: string) => any;
getInstance: () => any;
}, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, {} & {
success: (result: CaptchalaResult) => any;
expired: () => any;
error: (error: any) => any;
close: () => any;
ready: () => any;
}, string, PublicProps, Readonly<CaptchalaProps> & Readonly<{
onSuccess?: ((result: CaptchalaResult) => any) | undefined;
onExpired?: (() => any) | undefined;
onError?: ((error: any) => any) | undefined;
onClose?: (() => any) | undefined;
onReady?: (() => any) | undefined;
}>, {
product: "popup" | "float" | "embed" | "bind";
action: string;
}, {}, {}, {}, string, ComponentProvideOptions, false, {
containerRef: HTMLDivElement;
}, HTMLDivElement>;
export { _default as Captchala }
export default _default;

export declare function isCaptchalaLoaded(): boolean;

export declare function loadCaptchalaSDK(): Promise<void>;

export { }
