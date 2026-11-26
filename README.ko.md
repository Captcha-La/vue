# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · [简体中文](https://github.com/Captcha-La/vue/blob/main/README.zh-CN.md) · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · **한국어** · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Captchala CAPTCHA 공식 Vue 3 컴포넌트 - Vue 애플리케이션을 위한 스마트 CAPTCHA 보호 기능을 제공합니다.

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## 설치

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## 빠른 시작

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

| Prop | 타입 | 기본값 | 설명 |
|------|------|---------|-------------|
| `appKey` | `string` | *필수* | Captchala 애플리케이션 키 |
| `serverToken` | `string` | - | 서버에서 발급한 일회용 챌린지 토큰입니다. 앱에 `server_token_required=true`가 설정된 경우 필수입니다. 아래 [프로덕션: serverToken 모드](#production-using-servertoken)를 참고하세요. |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | 표시 모드 |
| `action` | `string` | `'default'` | 액션 식별자 (예: 'login', 'register', 'checkout') |
| `lang` | `string` | 브라우저 언어 | 언어 코드 (`'zh-CN'`, `'en'`, `'ja'` 등). 지정하지 않으면 브라우저 언어를 사용 |

## 이벤트

| 이벤트 | 페이로드 | 설명 |
|-------|---------|-------------|
| `success` | `{ token, type, action }` | 검증에 성공하면 발생 |
| `error` | `error` | 검증에 실패하면 발생 |
| `close` | - | CAPTCHA가 닫히면 발생 |
| `expired` | - | pass token이 사용되기 전에 만료됨 (한 번만 발생하며, 리스너가 있으면 `error` 대신 발생하고 위젯에 만료 상태가 표시됨). [토큰 만료](#token-expiry) 참고 |
| `ready` | - | CAPTCHA가 준비되면 발생 |

## 메서드 (ref 사용)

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

| 메서드 | 설명 |
|--------|-------------|
| `verify()` | 검증 시작 |
| `reset()` | CAPTCHA 상태 초기화 |
| `destroy()` | CAPTCHA 인스턴스 제거 |
| `bindTo(selector)` | 요소에 바인딩 ('bind' 모드용) |

<a id="token-expiry"></a>
## 토큰 만료

`@success`로 받은 pass token은 유효 시간이 제한되어 있습니다. 사용자가 제출하기까지 너무 오래
기다리면 위젯에 검증이 만료되었다고 표시되고(바 또는 체크박스가 다시 검증하라고 안내합니다. `bind`
모드에서는 버튼이 직접 만든 것이므로 아무것도 표시되지 않습니다) `@expired`가 한 번 발생합니다.
`@expired` 리스너가 있으면 `@error`는 발생하지 않습니다. 이후 동작은 직접 정하면 됩니다. 예를 들어
자체 메시지를 보여 주고 `reset()`과 `verify()`를 차례로 호출해 새 검증을 시작할 수 있습니다.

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

`@expired` 리스너(또는 `:on-expired` prop)가 없으면 이전과 마찬가지로 `@error`가 한 번 발생합니다
(class `expired`). 오프라인 토큰이나 성능 저하(degraded) 토큰에서는 `@expired`가 발생하지 않습니다.

## 표시 모드

### Popup 모드 (기본값)
버튼을 표시하고, 버튼을 누르면 CAPTCHA 팝업 대화상자가 열립니다.

```vue
<Captchala app-key="your-key" product="popup" />
```

### Float 모드
인라인 플로팅 CAPTCHA 위젯을 표시합니다.

```vue
<Captchala app-key="your-key" product="float" />
```

### Embed 모드
CAPTCHA를 페이지에 직접 삽입합니다.

```vue
<Captchala app-key="your-key" product="embed" />
```

### Bind 모드
기존 버튼에 CAPTCHA를 바인딩하여 버튼을 클릭할 때 검증합니다.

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
## 프로덕션: `serverToken` 사용

프로덕션 환경(로그인, 회원가입, 결제 등)에서는 **서버 발급 토큰 플로우**를 권장합니다.
백엔드가 앱 시크릿을 보관하고, `X-App-Key`와 `X-App-Secret`으로 `POST /v1/server/challenge/issue`를
호출해 일회용 `server_token`(TTL 5분)을 발급받은 뒤, 그 토큰을 브라우저에 전달합니다.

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

백엔드 엔드포인트 예시 (Node.js / Express):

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

참고:
- `X-App-Secret`을 브라우저 코드에 절대 포함하지 마세요.
- 각 `server_token`은 정확히 한 번만 사용할 수 있습니다. 위젯을 마운트할 때마다 새로 발급하세요.
- `server_token_required=false`인 레거시 앱은 계속해서 공개 `appKey`만 사용하는 플로우를 쓸 수 있습니다.

## 서버 측 검증

`onSuccess`에서 토큰을 받은 후 서버에서 검증하세요.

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

## TypeScript 지원

TypeScript를 완벽하게 지원합니다.

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## 라이선스

MIT License - 자세한 내용은 [LICENSE](./LICENSE)를 참고하세요.

## 링크

- [웹사이트](https://captcha.la)
- [문서](https://docs.captcha.la/sdk/vue)
- [대시보드](https://dash.captcha.la)
