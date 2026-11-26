# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · **Português (BR)** · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Componente oficial do Captchala CAPTCHA para Vue 3: proteção CAPTCHA inteligente para suas aplicações Vue.

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## Instalação

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## Início rápido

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

| Prop | Tipo | Padrão | Descrição |
|------|------|---------|-------------|
| `appKey` | `string` | *obrigatório* | A chave da sua aplicação Captchala |
| `serverToken` | `string` | - | Token de desafio de uso único emitido pelo servidor. Obrigatório quando a app tem `server_token_required=true`. Veja [Produção: modo serverToken](#production-using-servertoken) abaixo. |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | Modo de exibição |
| `action` | `string` | `'default'` | Identificador da ação (ex.: 'login', 'register', 'checkout') |
| `lang` | `string` | idioma do navegador | Código de idioma (`'zh-CN'`, `'en'`, `'ja'` etc.); sem valor = idioma do navegador |

## Eventos

| Evento | Payload | Descrição |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | Disparado quando a verificação é bem-sucedida |
| `error` | `error` | Disparado quando a verificação falha |
| `close` | - | Disparado quando o CAPTCHA é fechado |
| `expired` | - | O pass token expirou antes de ser usado (dispara uma vez; com um listener, no lugar de `error`; o widget mostra a expiração). Veja [Expiração do token](#token-expiry) |
| `ready` | - | Disparado quando o CAPTCHA está pronto |

## Métodos (via ref)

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

| Método | Descrição |
|--------|-------------|
| `verify()` | Inicia a verificação |
| `reset()` | Redefine o estado do CAPTCHA |
| `destroy()` | Destrói a instância do CAPTCHA |
| `bindTo(selector)` | Vincula a um elemento (para o modo 'bind') |

<a id="token-expiry"></a>
## Expiração do token

O pass token recebido em `@success` tem validade limitada. Se o usuário demorar demais para
enviar, o widget mostra que a verificação expirou (a barra ou a caixa de seleção pede uma nova
verificação; no modo `bind` nada é exibido, já que o botão é seu) e `@expired` dispara uma vez.
Com um listener de `@expired`, `@error` não dispara. Você decide o que mais acontece; por exemplo,
mostrar sua própria mensagem e chamar `reset()` e depois `verify()` para iniciar uma nova verificação:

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

Sem um listener de `@expired` (ou a prop `:on-expired`), `@error` dispara uma vez
(classe `expired`), como antes. `@expired` nunca dispara para tokens offline ou degradados.

## Modos de exibição

### Modo Popup (padrão)
Exibe um botão que abre uma caixa de diálogo pop-up com o CAPTCHA.

```vue
<Captchala app-key="your-key" product="popup" />
```

### Modo Float
Exibe um widget de CAPTCHA flutuante embutido na página.

```vue
<Captchala app-key="your-key" product="float" />
```

### Modo Embed
Incorpora o CAPTCHA diretamente na página.

```vue
<Captchala app-key="your-key" product="embed" />
```

### Modo Bind
Vincula o CAPTCHA a um botão existente e verifica quando o botão é clicado.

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
## Produção: usando `serverToken`

Em produção (login, cadastro, pagamento etc.) recomendamos o
**fluxo com token emitido pelo servidor**. Seu backend guarda o segredo da app, chama
`POST /v1/server/challenge/issue` com `X-App-Key` + `X-App-Secret` para gerar um
`server_token` de uso único (TTL de 5 minutos) e entrega esse token ao navegador.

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

Exemplo de endpoint de backend (Node.js / Express):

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

Observações:
- Nunca coloque `X-App-Secret` no código do navegador.
- Cada `server_token` pode ser usado exatamente uma vez. Gere um novo antes de cada montagem do widget.
- Apps legadas com `server_token_required=false` ainda podem usar o fluxo apenas com o `appKey` público.

## Validação no servidor

Depois de receber o token em `onSuccess`, valide-o no seu servidor:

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

## Suporte a TypeScript

Inclui suporte completo a TypeScript:

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## Licença

Licença MIT: veja [LICENSE](./LICENSE) para mais detalhes.

## Links

- [Site](https://captcha.la)
- [Documentação](https://docs.captcha.la/sdk/vue)
- [Painel](https://dash.captcha.la)
