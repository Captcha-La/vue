import { defineComponent as T, ref as y, watch as p, nextTick as C, onMounted as g, onUnmounted as v, openBlock as k, createElementBlock as S, normalizeClass as b } from "vue";
const m = [
  "cdn.captcha-cdn.net",
  "cdn.captchala.com"
], h = 1e4, t = {
  loading: !1,
  loaded: !1,
  error: null,
  promise: null
};
function f(n, a, l = 0) {
  return new Promise((o, i) => {
    if (l >= n.length) {
      i(new Error("All CDN servers failed"));
      return;
    }
    const d = `https://${n[l]}${a}`, e = document.createElement("script");
    e.src = d, e.async = !0, e.crossOrigin = "anonymous";
    let s = !1, c;
    const r = (u = !1) => {
      s = !0, clearTimeout(c), e.onload = null, e.onerror = null, u && e.parentNode && e.parentNode.removeChild(e);
    };
    e.onload = () => {
      s || (r(!1), o());
    }, e.onerror = () => {
      s || (r(!0), f(n, a, l + 1).then(o).catch(i));
    }, c = setTimeout(() => {
      s || (r(!0), f(n, a, l + 1).then(o).catch(i));
    }, h), document.body.appendChild(e);
  });
}
function w(n, a) {
  const l = `https://${n[0]}${a}`;
  if (document.querySelector(`link[href="${l}"]`)) return;
  const o = document.createElement("link");
  o.rel = "stylesheet", o.href = l, o.crossOrigin = "anonymous", document.head.appendChild(o);
}
function _() {
  return t.loaded || window.Captchala ? (t.loaded = !0, Promise.resolve()) : (t.loading && t.promise || (t.loading = !0, t.promise = new Promise((n, a) => {
    if (w(m, "/captchala.css"), document.querySelector('script[src*="captchala.js"]')) {
      let o = 0;
      const i = h / 50, d = setInterval(() => {
        o++, window.Captchala ? (clearInterval(d), t.loaded = !0, t.loading = !1, n()) : o >= i && (clearInterval(d), t.loading = !1, t.error = new Error("SDK load timeout - script exists but SDK not initialized"), a(t.error));
      }, 50);
      return;
    }
    f(m, "/captchala.js").then(() => {
      t.loaded = !0, t.loading = !1, n();
    }).catch((o) => {
      t.loading = !1, t.error = o, a(o);
    });
  })), t.promise);
}
function R() {
  return t.loaded || !!window.Captchala;
}
const E = /* @__PURE__ */ T({
  __name: "Captchala",
  props: {
    appKey: {},
    product: { default: "popup" },
    action: { default: "default" },
    lang: {},
    bindTo: {},
    serverToken: {},
    onServerTokenExpired: {},
    theme: {}
  },
  emits: ["success", "error", "close", "ready"],
  setup(n, { expose: a, emit: l }) {
    const o = n, i = l, d = y(null);
    let e = null, s = null;
    async function c() {
      try {
        if (await _(), !window.Captchala || !d.value) return;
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
        }), e.onReady(() => i("ready")).onSuccess((r) => i("success", r)).onError((r) => i("error", r)).onClose(() => i("close")), o.product === "bind" && o.bindTo ? e.bindTo(o.bindTo) : o.product !== "bind" && e.appendTo(d.value);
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
    }), p(
      () => [o.appKey, o.product, o.bindTo, o.serverToken],
      () => {
        s && clearTimeout(s), s = setTimeout(() => {
          C(() => c());
        }, 100);
      }
    ), p(
      () => o.lang,
      (r) => {
        r && (e != null && e.setLang) && e.setLang(r);
      }
    ), g(() => {
      c();
    }), v(() => {
      s && (clearTimeout(s), s = null), e && (e.destroy(), e = null);
    }), (r, u) => (k(), S("div", {
      ref_key: "containerRef",
      ref: d,
      class: b(["captchala-container", { "captchala-container--bind": o.product === "bind" }])
    }, null, 2));
  }
}), x = (n, a) => {
  const l = n.__vccOpts || n;
  for (const [o, i] of a)
    l[o] = i;
  return l;
}, D = /* @__PURE__ */ x(E, [["__scopeId", "data-v-dbf917ef"]]);
export {
  D as Captchala,
  D as default,
  R as isCaptchalaLoaded,
  _ as loadCaptchalaSDK
};
