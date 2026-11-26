# @captcha-la/vue

**English** · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Official Captchala CAPTCHA Vue 3 component - Smart CAPTCHA protection for your Vue applications.

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## Installation

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## Quick Start

```vue
<template>
  <Captchala
    app-key="your-app-key"
    product="popup"
    @success="handleSuccess"
    @error="handleError"
  />
</template>

<script setup>
import { Captchala } from '@captcha-la/vue'

function handleSuccess(result) {
  console.log('Verification successful!')
  console.log('Token:', result.token)
  // Send token to your server for validation
}

function handleError(error) {
  console.error('Verification failed:', error)
}
</script>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `appKey` | `string` | *required* | Your Captchala application key |
| `serverToken` | `string` | - | One-time, server-issued challenge token. Required when the app has `server_token_required=true`. See [Production: serverToken mode](#production-using-servertoken) below. |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | Display mode |
| `action` | `string` | `'default'` | Action identifier (e.g., 'login', 'register', 'checkout') |
| `lang` | `string` | browser language | Language code (`'zh-CN'`, `'en'`, `'ja'`, etc.); unset = the browser language |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | Fired when verification succeeds |
| `error` | `error` | Fired when verification fails |
| `close` | - | Fired when CAPTCHA is closed |
| `expired` | - | The pass token expired before it was used (fires once; with a listener, instead of `error`; the widget shows the expiry). See [Token expiry](#token-expiry) |
| `ready` | - | Fired when CAPTCHA is ready |

## Methods (via ref)

```vue
<template>
  <Captchala ref="captchaRef" app-key="your-app-key" />
  <button @click="handleVerify">Verify</button>
</template>

<script setup>
import { ref } from 'vue'
import { Captchala } from '@captcha-la/vue'

const captchaRef = ref()

function handleVerify() {
  captchaRef.value?.verify()
}
</script>
```

| Method | Description |
|--------|-------------|
| `verify()` | Trigger verification |
| `reset()` | Reset CAPTCHA state |
| `destroy()` | Destroy CAPTCHA instance |
| `bindTo(selector)` | Bind to element (for 'bind' mode) |

## Token expiry

The pass token from `@success` is valid for a limited time. If the user waits too
long before submitting, the widget shows that the verification expired (the bar
or checkbox asks to verify again; in `bind` mode nothing is shown, since the
button is yours) and `@expired` fires once. With an `@expired` listener `@error`
does not fire. You decide what else happens, for example show your own message
and call `reset()` then `verify()` to start a new verification:

```vue
<template>
  <Captchala ref="captchaRef" app-key="your-app-key" @success="onSuccess" @expired="onExpired" />
  <p v-if="expired">Token expired. <button @click="verifyAgain">Verify again</button></p>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Captchala } from '@captcha-la/vue'

const captchaRef = ref()
const token = ref('')
const expired = ref(false)
function onSuccess(r: { token: string }) { token.value = r.token; expired.value = false }
function onExpired() { token.value = ''; expired.value = true }
function verifyAgain() {
  expired.value = false
  captchaRef.value?.reset()
  captchaRef.value?.verify()
}
</script>
```

Without an `@expired` listener (or `:on-expired` prop), `@error` fires once
(class `expired`), as before. `@expired` never fires for offline or degraded tokens.

## Display Modes

### Popup Mode (Default)
Shows a button that triggers a popup CAPTCHA dialog.

```vue
<Captchala app-key="your-key" product="popup" />
```

### Float Mode
Displays an inline floating CAPTCHA widget.

```vue
<Captchala app-key="your-key" product="float" />
```

### Embed Mode
Embeds the CAPTCHA directly in the page.

```vue
<Captchala app-key="your-key" product="embed" />
```

### Bind Mode
Binds CAPTCHA to an existing button - verifies when the button is clicked.

```vue
<template>
  <Captchala
    ref="captchaRef"
    app-key="your-key"
    product="bind"
    @success="handleSuccess"
  />
  <button id="submit-btn">Submit</button>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const captchaRef = ref()

onMounted(() => {
  captchaRef.value?.bindTo('#submit-btn')
})

function handleSuccess(result) {
  // Form can now be submitted with result.token
}
</script>
```

## Production: using `serverToken`

For production (login, registration, payment, etc.) we recommend the
**server-issued token flow**. Your backend holds the app secret, calls
`POST /v1/server/challenge/issue` with `X-App-Key` + `X-App-Secret` to mint a
one-time `server_token` (5-minute TTL), and hands that token to the browser.

```vue
<template>
  <div v-if="!serverToken">Loading...</div>
  <Captchala
    v-else
    :server-token="serverToken"
    app-key="pk_your_public_app_key"
    action="login"
    @success="onSuccess"
  />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Captchala } from '@captcha-la/vue'

const serverToken = ref<string>()

onMounted(async () => {
  // Your own backend endpoint that proxies /v1/server/challenge/issue
  const r = await fetch('/api/captcha-token')
  const d = await r.json()
  serverToken.value = d.server_token
})

function onSuccess(result: { token: string }) {
  console.log('pass_token:', result.token)
}
</script>
```

Example backend endpoint (Node.js / Express):

```js
// server.js — call this from your own /api/captcha-token handler
app.get('/api/captcha-token', async (req, res) => {
  const r = await fetch('https://verify.captcha.la/v1/server/challenge/issue', {
    method: 'POST',
    headers: {
      'X-App-Key': process.env.CAPTCHALA_APP_KEY,
      'X-App-Secret': process.env.CAPTCHALA_APP_SECRET,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'action=login&ttl=300'
  })
  const { data } = await r.json()
  res.json({ server_token: data.server_token })
})
```

Notes:
- Never embed `X-App-Secret` in browser code.
- Each `server_token` can be used exactly once. Regenerate before every widget mount.
- Legacy apps with `server_token_required=false` can still use the public `appKey`-only flow.

## Server-side Validation

After receiving the token from `onSuccess`, validate it on your server:

```js
// Your backend
const response = await fetch('https://verify.captcha.la/v1/validate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-App-Key': process.env.CAPTCHALA_APP_KEY,
    'X-App-Secret': process.env.CAPTCHALA_APP_SECRET
  },
  // pass_token = result.token from onSuccess; client_ip is optional but recommended
  body: JSON.stringify({ pass_token: token, client_ip: req.ip })
})

const result = await response.json()
if (result.code === 0 && result.data.valid === true) {
  // Token is valid, proceed with the request
}
```

## TypeScript Support

Full TypeScript support is included:

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## License

MIT License - see [LICENSE](./LICENSE) for details.

## Links

- [Website](https://captcha.la)
- [Documentation](https://docs.captcha.la/sdk/vue)
- [Dashboard](https://dash.captcha.la)
