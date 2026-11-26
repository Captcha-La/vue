# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · **Deutsch**

Offizielle Captchala-CAPTCHA-Komponente für Vue 3 – intelligenter CAPTCHA-Schutz für Ihre Vue-Anwendungen.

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

## Schnellstart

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

| Prop | Typ | Standardwert | Beschreibung |
|------|------|---------|-------------|
| `appKey` | `string` | *erforderlich* | Ihr Captchala-Anwendungsschlüssel |
| `serverToken` | `string` | - | Einmaliges, vom Server ausgestelltes Challenge-Token. Erforderlich, wenn für die App `server_token_required=true` gesetzt ist. Siehe [Produktion: serverToken-Modus](#production-using-servertoken) weiter unten. |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | Anzeigemodus |
| `action` | `string` | `'default'` | Aktionskennung (z. B. 'login', 'register', 'checkout') |
| `lang` | `string` | Browsersprache | Sprachcode (`'zh-CN'`, `'en'`, `'ja'` usw.); nicht gesetzt = Browsersprache |

## Events

| Event | Payload | Beschreibung |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | Wird ausgelöst, wenn die Verifizierung erfolgreich ist |
| `error` | `error` | Wird ausgelöst, wenn die Verifizierung fehlschlägt |
| `close` | - | Wird ausgelöst, wenn das CAPTCHA geschlossen wird |
| `expired` | - | Das pass token ist abgelaufen, bevor es verwendet wurde (wird einmal ausgelöst; mit Listener anstelle von `error`; das Widget zeigt den Ablauf an). Siehe [Ablauf des Tokens](#token-expiry) |
| `ready` | - | Wird ausgelöst, wenn das CAPTCHA bereit ist |

## Methoden (über ref)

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

| Methode | Beschreibung |
|--------|-------------|
| `verify()` | Verifizierung starten |
| `reset()` | CAPTCHA-Zustand zurücksetzen |
| `destroy()` | CAPTCHA-Instanz entfernen |
| `bindTo(selector)` | An ein Element binden (für den Modus 'bind') |

<a id="token-expiry"></a>
## Ablauf des Tokens

Das pass token aus `@success` ist nur begrenzt gültig. Wartet der Nutzer zu lange mit dem Absenden,
zeigt das Widget an, dass die Verifizierung abgelaufen ist (die Leiste bzw. Checkbox fordert zur
erneuten Verifizierung auf; im Modus `bind` wird nichts angezeigt, da der Button Ihnen gehört), und
`@expired` wird einmal ausgelöst. Mit einem `@expired`-Listener wird `@error` nicht ausgelöst. Was
sonst passiert, entscheiden Sie – zum Beispiel eine eigene Meldung anzeigen und `reset()` und dann
`verify()` aufrufen, um eine neue Verifizierung zu starten:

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

Ohne `@expired`-Listener (oder `:on-expired`-Prop) wird wie bisher einmal `@error` ausgelöst
(Klasse `expired`). Für Offline- oder Degraded-Tokens wird `@expired` nie ausgelöst.

## Anzeigemodi

### Popup-Modus (Standard)
Zeigt einen Button, der einen CAPTCHA-Popup-Dialog öffnet.

```vue
<Captchala app-key="your-key" product="popup" />
```

### Float-Modus
Zeigt ein schwebendes Inline-CAPTCHA-Widget an.

```vue
<Captchala app-key="your-key" product="float" />
```

### Embed-Modus
Bettet das CAPTCHA direkt in die Seite ein.

```vue
<Captchala app-key="your-key" product="embed" />
```

### Bind-Modus
Bindet das CAPTCHA an einen vorhandenen Button und verifiziert beim Klick darauf.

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

<a id="production-using-servertoken"></a>
## Produktion: `serverToken` verwenden

Für die Produktion (Login, Registrierung, Zahlung usw.) empfehlen wir den
**Ablauf mit serverseitig ausgestelltem Token**. Ihr Backend verwahrt das App-Secret, ruft
`POST /v1/server/challenge/issue` mit `X-App-Key` + `X-App-Secret` auf, um ein einmaliges
`server_token` (TTL 5 Minuten) zu erzeugen, und übergibt dieses Token an den Browser.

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

Beispiel für einen Backend-Endpunkt (Node.js / Express):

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

Hinweise:
- Betten Sie `X-App-Secret` niemals in Browser-Code ein.
- Jedes `server_token` kann genau einmal verwendet werden. Erzeugen Sie vor jedem Mounten des Widgets ein neues.
- Ältere Apps mit `server_token_required=false` können weiterhin den Ablauf nur mit dem öffentlichen `appKey` nutzen.

## Serverseitige Validierung

Nachdem Sie das Token in `onSuccess` erhalten haben, validieren Sie es auf Ihrem Server:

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

## TypeScript-Unterstützung

Vollständige TypeScript-Unterstützung ist enthalten:

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## Lizenz

MIT-Lizenz – Details siehe [LICENSE](./LICENSE).

## Links

- [Website](https://captcha.la)
- [Dokumentation](https://docs.captcha.la/sdk/vue)
- [Dashboard](https://dash.captcha.la)
