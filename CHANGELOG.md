# Changelog

## 1.1.2

- README in Japanese, Korean, Spanish, Portuguese (BR) and German, with a language switcher in every README. No code changes.

## 1.1.1

- README: server-side examples use the current endpoints (`https://verify.captcha.la/v1/validate`
  with `pass_token`, and `/v1/server/challenge/issue` on the same host); fixed documentation links.
  No code changes.

## 1.1.0

- `expired` event (or `onExpired` prop): called once when the pass token of the last success
  expires before it was used; with a listener, instead of @error. Either way the widget shows
  that the verification expired; call `reset()` then `verify()` for a new verification, or
  show your own prompt. Without one, @error fires once, as before.
- Needs the current CDN SDK; with an older one the handler is never called.

## 1.0.2

- Pass the `theme` option through to the SDK; `lang` defaults to the browser language.

## 1.0.1

- Initial public release.
