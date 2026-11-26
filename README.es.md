# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · **Español** · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Componente oficial de Captchala CAPTCHA para Vue 3: protección CAPTCHA inteligente para tus aplicaciones Vue.

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## Instalación

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## Inicio rápido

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

| Prop | Tipo | Valor por defecto | Descripción |
|------|------|---------|-------------|
| `appKey` | `string` | *obligatorio* | La clave de tu aplicación Captchala |
| `serverToken` | `string` | - | Token de desafío de un solo uso emitido por el servidor. Obligatorio cuando la app tiene `server_token_required=true`. Consulta [Producción: modo serverToken](#production-using-servertoken) más abajo. |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | Modo de visualización |
| `action` | `string` | `'default'` | Identificador de la acción (p. ej., 'login', 'register', 'checkout') |
| `lang` | `string` | idioma del navegador | Código de idioma (`'zh-CN'`, `'en'`, `'ja'`, etc.); si no se indica, se usa el idioma del navegador |

## Eventos

| Evento | Payload | Descripción |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | Se emite cuando la verificación tiene éxito |
| `error` | `error` | Se emite cuando la verificación falla |
| `close` | - | Se emite cuando se cierra el CAPTCHA |
| `expired` | - | El pass token caducó antes de usarse (se emite una sola vez; si hay un listener, en lugar de `error`; el widget muestra la caducidad). Consulta [Caducidad del token](#token-expiry) |
| `ready` | - | Se emite cuando el CAPTCHA está listo |

## Métodos (mediante ref)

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

| Método | Descripción |
|--------|-------------|
| `verify()` | Inicia la verificación |
| `reset()` | Restablece el estado del CAPTCHA |
| `destroy()` | Destruye la instancia del CAPTCHA |
| `bindTo(selector)` | Vincula a un elemento (para el modo 'bind') |

<a id="token-expiry"></a>
## Caducidad del token

El pass token que recibes en `@success` tiene una validez limitada. Si el usuario tarda demasiado
en enviar el formulario, el widget indica que la verificación caducó (la barra o la casilla piden
verificar de nuevo; en el modo `bind` no se muestra nada, porque el botón es tuyo) y `@expired` se
emite una vez. Con un listener de `@expired`, `@error` no se emite. Tú decides qué más ocurre; por
ejemplo, mostrar tu propio mensaje y llamar a `reset()` y luego a `verify()` para iniciar una nueva
verificación:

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

Sin un listener de `@expired` (ni la prop `:on-expired`), `@error` se emite una vez
(clase `expired`), como antes. `@expired` nunca se emite para tokens offline o degradados.

## Modos de visualización

### Modo Popup (por defecto)
Muestra un botón que abre un diálogo emergente con el CAPTCHA.

```vue
<Captchala app-key="your-key" product="popup" />
```

### Modo Float
Muestra un widget de CAPTCHA flotante en línea.

```vue
<Captchala app-key="your-key" product="float" />
```

### Modo Embed
Inserta el CAPTCHA directamente en la página.

```vue
<Captchala app-key="your-key" product="embed" />
```

### Modo Bind
Vincula el CAPTCHA a un botón existente y verifica cuando se hace clic en él.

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
## Producción: uso de `serverToken`

En producción (inicio de sesión, registro, pagos, etc.) recomendamos el
**flujo con token emitido por el servidor**. Tu backend guarda el secreto de la app, llama a
`POST /v1/server/challenge/issue` con `X-App-Key` + `X-App-Secret` para generar un
`server_token` de un solo uso (TTL de 5 minutos) y entrega ese token al navegador.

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

Ejemplo de endpoint de backend (Node.js / Express):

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

Notas:
- Nunca incluyas `X-App-Secret` en el código del navegador.
- Cada `server_token` solo se puede usar una vez. Genera uno nuevo antes de cada montaje del widget.
- Las apps heredadas con `server_token_required=false` pueden seguir usando el flujo que solo requiere el `appKey` público.

## Validación en el servidor

Cuando recibas el token en `onSuccess`, valídalo en tu servidor:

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

## Soporte para TypeScript

Incluye soporte completo para TypeScript:

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## Licencia

Licencia MIT: consulta [LICENSE](./LICENSE) para más detalles.

## Enlaces

- [Sitio web](https://captcha.la)
- [Documentación](https://docs.captcha.la/sdk/vue)
- [Panel de control](https://dash.captcha.la)
