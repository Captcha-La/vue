# @captcha-la/vue

[English](https://github.com/Captcha-La/vue/blob/main/README.md) · **简体中文** · [日本語](https://github.com/Captcha-La/vue/blob/main/README.ja.md) · [한국어](https://github.com/Captcha-La/vue/blob/main/README.ko.md) · [Español](https://github.com/Captcha-La/vue/blob/main/README.es.md) · [Português (BR)](https://github.com/Captcha-La/vue/blob/main/README.pt-BR.md) · [Deutsch](https://github.com/Captcha-La/vue/blob/main/README.de.md)

Captchala 验证码 Vue 3 官方组件 —— 为你的 Vue 应用提供智能 CAPTCHA 防护。

[![npm version](https://img.shields.io/npm/v/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![npm downloads](https://img.shields.io/npm/dm/@captcha-la/vue.svg)](https://www.npmjs.com/package/@captcha-la/vue)
[![license](https://img.shields.io/npm/l/@captcha-la/vue.svg)](https://github.com/Captcha-La/vue/blob/main/LICENSE)

## 安装

```bash
npm install @captcha-la/vue
# or
yarn add @captcha-la/vue
# or
pnpm add @captcha-la/vue
```

## 快速上手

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
  console.log('验证成功')
  console.log('Token:', result.token)
  // 把 token 提交到你自己的后端校验
}

function handleError(error) {
  console.error('验证失败:', error)
}
</script>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `appKey` | `string` | *必填* | Captchala 应用 key |
| `serverToken` | `string` | - | 服务端签发的一次性 challenge token。当应用配置 `server_token_required=true` 时必填，详见下方 [生产环境：使用 serverToken](#生产环境使用-servertoken)。 |
| `product` | `'popup' \| 'float' \| 'embed' \| 'bind'` | `'popup'` | 显示模式 |
| `action` | `string` | `'default'` | 业务场景标识 (例如 'login'、'register'、'checkout') |
| `lang` | `string` | 浏览器语言 | 语言代码 (`'zh-CN'`、`'en'`、`'ja'` 等)；不设置时跟随浏览器语言 |

## 事件

| 事件 | Payload | 说明 |
|------|---------|------|
| `success` | `{ token, type, action }` | 验证成功时触发 |
| `error` | `error` | 验证失败时触发 |
| `close` | - | 验证码关闭时触发 |
| `expired` | - | pass token 在使用前过期（只触发一次；监听后代替 `error`；组件会显示验证已过期），见 [Token 过期](#token-过期) |
| `ready` | - | 验证码就绪时触发 |

## 通过 ref 调用方法

```vue
<template>
  <Captchala ref="captchaRef" app-key="your-app-key" />
  <button @click="handleVerify">触发验证</button>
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

| 方法 | 说明 |
|------|------|
| `verify()` | 手动触发验证 |
| `reset()` | 重置验证码状态 |
| `destroy()` | 销毁验证码实例 |
| `bindTo(selector)` | 绑定到指定元素（仅 'bind' 模式） |

## Token 过期

`@success` 拿到的 pass token 有有效期。用户拖太久才提交时，组件会显示验证已过期（触发条或复选框提示重新验证；
`bind` 模式不显示任何内容，因为按钮是你自己的），并触发一次 `@expired`；监听了它时不会触发 `@error`。其余由你决定，
例如显示你自己的提示，再依次调用 `reset()`、`verify()` 重新验证：

```vue
<template>
  <Captchala ref="captchaRef" app-key="your-app-key" @success="onSuccess" @expired="onExpired" />
  <p v-if="expired">验证已过期。 <button @click="verifyAgain">重新验证</button></p>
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

没有监听 `@expired`（也没传 `:on-expired`）时与以前相同，触发一次 `@error`（class 为 `expired`）。
离线或降级 token 不会触发 `@expired`。

## 显示模式

### Popup 模式（默认）
点击按钮弹出验证对话框。

```vue
<Captchala app-key="your-key" product="popup" />
```

### Float 模式
浮动面板形式的验证码。

```vue
<Captchala app-key="your-key" product="float" />
```

### Embed 模式
直接嵌入页面的验证码。

```vue
<Captchala app-key="your-key" product="embed" />
```

### Bind 模式
将验证码绑定到已有按钮，点击该按钮时触发验证。

```vue
<template>
  <Captchala
    ref="captchaRef"
    app-key="your-key"
    product="bind"
    @success="handleSuccess"
  />
  <button id="submit-btn">提交</button>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const captchaRef = ref()

onMounted(() => {
  captchaRef.value?.bindTo('#submit-btn')
})

function handleSuccess(result) {
  // 此时可以拿 result.token 提交表单
}
</script>
```

## 生产环境：使用 `serverToken`

生产环境（注册 / 登录 / 支付等）推荐使用 **服务端签发的一次性 token**。
后端持有 `app_secret`，调用 `POST /v1/server/challenge/issue`（带
`X-App-Key` + `X-App-Secret`）签发一次性 `server_token`（TTL 5 分钟，单次消费），
再下发给前端。这样可以避免任何拿到公开 `app_key` 的人通过打码平台批量调用。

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
  // 你自己的后端代理 /v1/server/challenge/issue
  const r = await fetch('/api/captcha-token')
  const d = await r.json()
  serverToken.value = d.server_token
})

function onSuccess(result: { token: string }) {
  console.log('pass_token:', result.token)
}
</script>
```

后端示例（Node.js / Express）：

```js
// server.js — 在你自己的 /api/captcha-token handler 里调用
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

注意事项：
- 永远不要把 `X-App-Secret` 放进浏览器代码。
- 每个 `server_token` 只能用一次，每次挂载组件前都要重新生成。
- 老应用如果 `server_token_required=false`，仍然可以只用公开 `appKey` 模式。

## 服务端校验

收到 `onSuccess` 返回的 token 后，在你的服务端做最终校验：

```js
// 你的后端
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
  // 校验通过，继续处理业务请求
}
```

## TypeScript 支持

完整 TypeScript 类型已内置：

```ts
import { Captchala, type CaptchalaProps, type CaptchalaResult } from '@captcha-la/vue'
```

## 开源协议

MIT，详见 [LICENSE](./LICENSE)。

## 链接

- [官网](https://captcha.la)
- [文档](https://docs.captcha.la/zh-CN/sdk/vue)
- [Dashboard](https://dash.captcha.la)
