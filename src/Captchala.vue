<template>
  <div ref="containerRef" class="captchala-container" :class="{ 'captchala-container--bind': props.product === 'bind' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { loadCaptchalaSDK } from './loader'

export interface CaptchalaProps {
  appKey: string
  product?: 'popup' | 'float' | 'embed' | 'bind'
  action?: string
  lang?: string
  /** Element selector or HTMLElement to bind to (only for product="bind") */
  bindTo?: string | HTMLElement
  /**
   * One-time server_token issued by your backend via POST /v1/server/challenge/issue
   * (with X-App-Key + X-App-Secret). If your captcha app has
   * `server_token_required=true`, this prop is mandatory.
   * Recommended for production: prevents anyone with the public app_key
   * from farming out captchas to human-solver farms.
   */
  serverToken?: string
  /**
   * Optional: called when the current `serverToken` is rejected
   * (server_token_invalid / exhausted / app_mismatch / binding_mismatch).
   * Return a new token to retry once, or null to surface the error.
   * If not provided, the SDK does not auto-retry — @error fires immediately.
   */
  onServerTokenExpired?: () => Promise<string | null> | string | null
  /** Theme: preset string or { custom: { brightness: 'light'|'dark'|'system', ... } }. */
  theme?: any
  /**
   * Set by `@expired="..."` (or passed as a prop). Called once when the pass token
   * of the last success expires before it was used. With a listener the widget stays
   * as it is (no @error): show your own message and call `reset()` then `verify()` on
   * the component. Without one the SDK behaves as before (the bar shows
   * "Verification expired"; @error fires once).
   */
  onExpired?: () => void
}

export interface CaptchalaResult {
  token: string
  type: string
  action: string
  offline?: boolean
  clientOnly?: boolean
}

const props = withDefaults(defineProps<CaptchalaProps>(), {
  product: 'popup',
  action: 'default'
  // lang: undefined → SDK falls back to navigator.language
})

const emit = defineEmits<{
  (e: 'success', result: CaptchalaResult): void
  (e: 'expired'): void
  (e: 'error', error: any): void
  (e: 'close'): void
  (e: 'ready'): void
}>()

const containerRef = ref<HTMLElement | null>(null)
let captchaInstance: any = null
let initDebounceTimer: ReturnType<typeof setTimeout> | null = null

// Initialize captcha
async function initCaptcha() {
  try {
    await loadCaptchalaSDK()

    if (!window.Captchala || !containerRef.value) return

    // Destroy existing instance
    if (captchaInstance) {
      captchaInstance.destroy()
      captchaInstance = null
    }

    // Clear container properly to avoid memory leaks
    while (containerRef.value.firstChild) {
      containerRef.value.removeChild(containerRef.value.firstChild)
    }

    captchaInstance = window.Captchala.init({
      appKey: props.appKey,
      product: props.product,
      action: props.action,
      lang: props.lang,
      theme: props.theme,
      serverToken: props.serverToken,
      onServerTokenExpired: props.onServerTokenExpired
        ? () => props.onServerTokenExpired?.() ?? null
        : undefined,
    })

    captchaInstance
      .onReady(() => emit('ready'))
      .onSuccess((result: CaptchalaResult) => emit('success', result))
      .onError((err: any) => emit('error', err))
      .onClose(() => emit('close'))
    // Registered with the SDK only with a listener: without one the SDK behaves as before.
    // (emit() reaches the @expired listener, which Vue passes in as the onExpired prop.)
    if (props.onExpired && typeof captchaInstance.onExpired === 'function') {
      captchaInstance.onExpired(() => emit('expired'))
    }

    if (props.product === 'bind' && props.bindTo) {
      // bind mode: bindTo must be called synchronously after init
      captchaInstance.bindTo(props.bindTo)
    } else if (props.product !== 'bind') {
      captchaInstance.appendTo(containerRef.value)
    }
  } catch (err) {
    emit('error', err)
  }
}

// Expose methods for parent component
defineExpose({
  verify: () => captchaInstance?.verify(),
  reset: () => captchaInstance?.reset(),
  destroy: () => captchaInstance?.destroy(),
  bindTo: (selector: string | HTMLElement) => captchaInstance?.bindTo(selector),
  setLang: (lang: string) => captchaInstance?.setLang?.(lang),
  getInstance: () => captchaInstance
})

// Watch reinit-triggering props (不含 lang —— lang 改动走 setLang 原地切, 避免拆掉已打开的 voice overlay)
watch(
  () => [props.appKey, props.product, props.bindTo, props.serverToken, !!props.onExpired],
  () => {
    if (initDebounceTimer) {
      clearTimeout(initDebounceTimer)
    }
    initDebounceTimer = setTimeout(() => {
      nextTick(() => initCaptcha())
    }, 100)
  }
)

// Lang 改动: 原地切, 不重挂; 若 voice overlay 正打开会自动拉对应语种音频并播放
watch(
  () => props.lang,
  (newLang) => {
    if (newLang && captchaInstance?.setLang) {
      captchaInstance.setLang(newLang)
    }
  }
)

onMounted(() => {
  initCaptcha()
})

onUnmounted(() => {
  if (initDebounceTimer) {
    clearTimeout(initDebounceTimer)
    initDebounceTimer = null
  }
  if (captchaInstance) {
    captchaInstance.destroy()
    captchaInstance = null
  }
})
</script>

<style scoped>
.captchala-container {
  min-height: 50px;
}
.captchala-container--bind {
  min-height: 0;
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
</style>
