# Changelog

## 1.1.0

- `expired` event (or `onExpired` prop): called once when the pass token of the last success
  expires before it was used. With a listener the widget stays as it is and @error does not
  fire; call `reset()` then `verify()` for a new verification. Without one, behaviour is
  unchanged (the bar shows "Verification expired" and @error fires once).
- Needs the current CDN SDK; with an older one the handler is never called.

## 1.0.2

- Pass the `theme` option through to the SDK; `lang` defaults to the browser language.

## 1.0.1

- Initial public release.
