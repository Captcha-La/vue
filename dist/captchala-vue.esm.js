import { defineComponent as T, ref as y, watch as f, nextTick as C, onMounted as g, onUnmounted as v, openBlock as k, createElementBlock as E, normalizeClass as x } from "vue";
const m = [
  "cdn.captcha-cdn.net",
  "cdn.captchala.com"
], h = 1e4, t = {
  loading: !1,
  loaded: !1,
  error: null,
  promise: null
};
function p(n, a, l = 0) {
  return new Promise((o, i) => {
    if (l >= n.length) {
      i(new Error("All CDN servers failed"));
      return;
    }
    const d = `https://${n[l]}${a}`, e = document.createElement("script");
    e.src = d, e.async = !0, e.crossOrigin = "anonymous";
    let c = !1, s;
    const r = (u = !1) => {
      c = !0, clearTimeout(s), e.onload = null, e.onerror = null, u && e.parentNode && e.parentNode.removeChild(e);
    };
    e.onload = () => {
      c || (r(!1), o());
    }, e.onerror = () => {
      c || (r(!0), p(n, a, l + 1).then(o).catch(i));
    }, s = setTimeout(() => {
      c || (r(!0), p(n, a, l + 1).then(o).catch(i));
    }, h), document.body.appendChild(e);
  });
}
function S(n, a) {
  const l = `https://${n[0]}${a}`;
  if (document.querySelector(`link[href="${l}"]`)) return;
  const o = document.createElement("link");
  o.rel = "stylesheet", o.href = l, o.crossOrigin = "anonymous", document.head.appendChild(o);
}
function w() {
  return t.loaded || window.Captchala ? (t.loaded = !0, Promise.resolve()) : (t.loading && t.promise || (t.loading = !0, t.promise = new Promise((n, a) => {
    if (S(m, "/captchala.css"), document.querySelector('script[src*="captchala.js"]')) {
      let o = 0;
      const i = h / 50, d = setInterval(() => {
        o++, window.Captchala ? (clearInterval(d), t.loaded = !0, t.loading = !1, n()) : o >= i && (clearInterval(d), t.loading = !1, t.error = new Error("SDK load timeout - script exists but SDK not initialized"), a(t.error));
      }, 50);
      return;
    }
    p(m, "/captchala.js").then(() => {
      t.loaded = !0, t.loading = !1, n();
    }).catch((o) => {
      t.loading = !1, t.error = o, a(o);
    });
  })), t.promise);
}
function R() {
  return t.loaded || !!window.Captchala;
}
const b = /* @__PURE__ */ T({
  __name: "Captchala",
  props: {
    appKey: {},
    product: { default: "popup" },
    action: { default: "default" },
    lang: {},
    bindTo: {},
    serverToken: {},
    onServerTokenExpired: {},
    theme: {},
    onExpired: {}
  },
  emits: ["success", "expired", "error", "close", "ready"],
  setup(n, { expose: a, emit: l }) {
    const o = n, i = l, d = y(null);
    let e = null, c = null;
    async function s() {
      try {
        if (await w(), !window.Captchala || !d.value) return;
        for (e && (e.destroy(), e = null); d.value.firstChild; )
          d.value.removeChild(d.value.firstChild);
        e = window.Captchala.init({
          appKey: o.appKey,
          product: o.product,
          action: o.action,
          lang: o.lang,
          theme: o.theme,
          serverToken: o.serverToken,
          onServerTokenExpired: o.onServerTokenExpired ? () => {
            var r;
            return ((r = o.onServerTokenExpired) == null ? void 0 : r.call(o)) ?? null;
          } : void 0
        }), e.onReady(() => i("ready")).onSuccess((r) => i("success", r)).onError((r) => i("error", r)).onClose(() => i("close")), o.onExpired && typeof e.onExpired == "function" && e.onExpired(() => i("expired")), o.product === "bind" && o.bindTo ? e.bindTo(o.bindTo) : o.product !== "bind" && e.appendTo(d.value);
      } catch (r) {
        i("error", r);
      }
    }
    return a({
      verify: () => e == null ? void 0 : e.verify(),
      reset: () => e == null ? void 0 : e.reset(),
      destroy: () => e == null ? void 0 : e.destroy(),
      bindTo: (r) => e == null ? void 0 : e.bindTo(r),
      setLang: (r) => {
        var u;
        return (u = e == null ? void 0 : e.setLang) == null ? void 0 : u.call(e, r);
      },
      getInstance: () => e
    }), f(
      () => [o.appKey, o.product, o.bindTo, o.serverToken, !!o.onExpired],
      () => {
        c && clearTimeout(c), c = setTimeout(() => {
          C(() => s());
        }, 100);
      }
    ), f(
      () => o.lang,
      (r) => {
        r && (e != null && e.setLang) && e.setLang(r);
      }
    ), g(() => {
      s();
    }), v(() => {
      c && (clearTimeout(c), c = null), e && (e.destroy(), e = null);
    }), (r, u) => (k(), E("div", {
      ref_key: "containerRef",
      ref: d,
      class: x(["captchala-container", { "captchala-container--bind": o.product === "bind" }])
    }, null, 2));
  }
}), _ = (n, a) => {
  const l = n.__vccOpts || n;
  for (const [o, i] of a)
    l[o] = i;
  return l;
}, D = /* @__PURE__ */ _(b, [["__scopeId", "data-v-dca74513"]]);
export {
  D as Captchala,
  D as default,
  R as isCaptchalaLoaded,
  w as loadCaptchalaSDK
};
