# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · **日本語** · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Captchala CAPTCHA の公式 Vue 3 コンポーネント。Vue アプリケーションをスマートな CAPTCHA で保護します。

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## インストール

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## クイックスタート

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

| Prop | 型 | デフォルト | 説明 |
|------|------|---------|-------------|
| `appKey` | `string` | *必須* | Captchala のアプリケーションキー |
| `serverToken` | `string` | - | サーバーが発行するワンタイムのチャレンジトークン。アプリで `server_token_required=true` が設定されている場合は必須です。下記の [本番環境: serverToken モード](#production-using-servertoken) を参照してください。 |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | 表示モード |
| `action` | `string` | `'default'` | アクション識別子（例: 'login'、'register'、'checkout'） |
| `lang` | `string` | ブラウザの言語 | 言語コード（`'zh-CN'`、`'en'`、`'ja'` など）。未指定の場合はブラウザの言語 |

## イベント

| イベント | ペイロード | 説明 |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | 検証に成功したときに発火 |
| `error` | `error` | 検証に失敗したときに発火 |
| `close` | - | CAPTCHA が閉じられたときに発火 |
| `expired` | - | pass token が使用前に期限切れになった（1 回だけ発火。リスナーがある場合は `error` の代わりに発火し、ウィジェットに期限切れが表示されます）。[トークンの有効期限](#token-expiry) を参照 |
| `ready` | - | CAPTCHA の準備が完了したときに発火 |

## メソッド（ref 経由）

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

| メソッド | 説明 |
|--------|-------------|
| `verify()` | 検証を開始する |
| `reset()` | CAPTCHA の状態をリセットする |
| `destroy()` | CAPTCHA インスタンスを破棄する |
| `bindTo(selector)` | 要素にバインドする（'bind' モード用） |

<a id="token-expiry"></a>
## トークンの有効期限

`@success` で受け取る pass token の有効期間は限られています。ユーザーが送信までに時間をかけすぎると、
ウィジェットに検証の期限切れが表示され（バーまたはチェックボックスが再検証を求めます。`bind` モードでは
ボタンがアプリ側のものなので何も表示されません）、`@expired` が 1 回だけ発火します。`@expired` リスナーが
ある場合、`@error` は発火しません。その後の処理はアプリ側で決められます。たとえば独自のメッセージを表示し、
`reset()` に続けて `verify()` を呼び出して新しい検証を開始できます。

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

`@expired` リスナー（または `:on-expired` prop）がない場合は、従来どおり `@error` が 1 回発火します
（class は `expired`）。オフライントークンや縮退モードのトークンでは `@expired` は発火しません。

## 表示モード

### Popup モード（デフォルト）
ボタンを表示し、クリックで CAPTCHA のポップアップダイアログを開きます。

```vue
<Captchala app-key="your-key" product="popup" />
```

### Float モード
インラインのフローティング CAPTCHA ウィジェットを表示します。

```vue
<Captchala app-key="your-key" product="float" />
```

### Embed モード
CAPTCHA をページに直接埋め込みます。

```vue
<Captchala app-key="your-key" product="embed" />
```

### Bind モード
既存のボタンに CAPTCHA をバインドし、ボタンのクリック時に検証します。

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
## 本番環境: `serverToken` の利用

本番環境（ログイン、会員登録、決済など）では、**サーバー発行トークンフロー** を推奨します。
バックエンドがアプリシークレットを保持し、`X-App-Key` と `X-App-Secret` を付けて
`POST /v1/server/challenge/issue` を呼び出してワンタイムの `server_token`（TTL 5 分）を発行し、
そのトークンをブラウザに渡します。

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

バックエンドのエンドポイント例（Node.js / Express）:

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

注意:
- `X-App-Secret` をブラウザのコードに埋め込まないでください。
- 各 `server_token` は 1 回しか使用できません。ウィジェットをマウントするたびに再発行してください。
- `server_token_required=false` のレガシーアプリでは、引き続き公開 `appKey` のみのフローを利用できます。

## サーバー側での検証

`onSuccess` でトークンを受け取ったら、サーバー側で検証します。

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

## TypeScript サポート

TypeScript に完全対応しています。

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## ライセンス

MIT License。詳細は [LICENSE](./LICENSE) を参照してください。

## リンク

- [ウェブサイト](https://captcha.la)
- [ドキュメント](https://docs.captcha.la/sdk/vue)
- [ダッシュボード](https://dash.captcha.la)
