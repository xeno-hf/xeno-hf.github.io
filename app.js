(() => {
  "use strict";

  const REPO = { rex: "xeno-hf/ReX", xb: "xeno-hf/XenoBrex" };
  const LATEST = (r) => `https://github.com/${r}/releases/latest`;

  const T = {
    zh: {
      android: "Android 手機", iphone: "iPhone", ipad: "iPad", windows: "Windows 電腦", mac: "Mac", linux: "Linux 電腦", chromeos: "Chromebook", other: "無法判斷",
      dl: (n) => `下載 ${n}`, via: (n) => `到 GitHub Releases 下載 ${n}`,
      name: { apk: "ReX（Android）", ipa: "ReX IPA", xbipa: "XenoBrex iPad 版", msi: "XenoBrex（Windows x64）", dmg: "XenoBrex（macOS Apple Silicon）", appimage: "XenoBrex（Linux x64）" },
      btn: { apk: "下載 APK", ipa: "下載 IPA（需自行簽署）" },
      viaShort: "到 GitHub Releases",
      iosSteps: "看 iPhone 安裝步驟", iosStepsIpad: "看 iPad 安裝步驟", phoneToo: "手機版 ReX", allDl: "選擇下載版本", xbList: "下載 XenoBrex",
      noteIos: "需要 iOS／iPadOS 15 以上，要用自己的 Apple ID 簽署安裝。",
      noteAndroid: "需要 Android 10 以上。",
      noteWin: "僅支援 x64。",
      seeReq: "看系統需求",
      tooOld: (v) => (device === "ipad" ? `ReX 和 XenoBrex iPad 版都需要 iPadOS 15 以上，你的系統是 ${v}。` : device === "android" ? `ReX 需要 Android 10 以上，你的系統是 ${v}。` : `ReX 需要 iOS 15 以上，你的系統是 ${v}。`),
      noteChromeos: "ChromeOS 沒有專用版本，請看下面的全部下載。",
      noteOther: "請從下面選你的裝置。",
      ver: (v, d) => (d ? `${v}` : `最新版 ${v}`),
      fail: (n) => `暫時讀不到 ${n} 的最新版資訊，${n} 的按鈕會帶你到 GitHub Releases 頁。`,
      noteMacArch: "XenoBrex Mac 版只支援 Apple Silicon（M 系列）。",
      noteArch: "僅支援 x64。",
      copied: "已複製網址",
      copyFail: "沒辦法自動複製，請手動複製：",
    },
    en: {
      android: "Android phone", iphone: "iPhone", ipad: "iPad", windows: "Windows PC", mac: "Mac", linux: "Linux PC", chromeos: "Chromebook", other: "Unknown",
      dl: (n) => `Download ${n}`, via: (n) => `Get ${n} on GitHub Releases`,
      name: { apk: "ReX (Android)", ipa: "ReX IPA", xbipa: "XenoBrex for iPad", msi: "XenoBrex (Windows x64)", dmg: "XenoBrex (macOS Apple Silicon)", appimage: "XenoBrex (Linux x64)" },
      btn: { apk: "Download APK", ipa: "Download IPA (sign it yourself)" },
      viaShort: "via GitHub Releases",
      iosSteps: "iPhone install steps", iosStepsIpad: "iPad install steps", phoneToo: "ReX for mobile", allDl: "All downloads", xbList: "Get XenoBrex",
      noteIos: "Requires iOS / iPadOS 15 or later; sign and install it with your own Apple ID.",
      noteAndroid: "Requires Android 10 or later.",
      noteWin: "The Windows version is x64.",
      seeReq: "System requirements",
      tooOld: (v) => (device === "ipad" ? `ReX and XenoBrex for iPad both need iPadOS 15 or later; your system is ${v}.` : device === "android" ? `ReX needs Android 10 or later; your system is ${v}.` : `ReX needs iOS 15 or later; your system is ${v}.`),
      noteChromeos: "There's no ChromeOS build; see all downloads below.",
      noteOther: "Pick your device from the list below.",
      ver: (v, d) => (d ? `${v}` : `Latest ${v}`),
      fail: (n) => `Couldn't load the latest ${n} version right now; its buttons open the GitHub Releases page.`,
      noteMacArch: "The Mac version of XenoBrex is Apple Silicon (M-series) only.",
      noteArch: "The Linux version is x64.",
      copied: "Link copied",
      copyFail: "Couldn't copy automatically. Copy this link:",
    },
  };

  const lang = document.documentElement.lang === "en" ? "en" : "zh";
  // Each language has its own URL. No redirect: only offer the other page when the browser prefers it.
  const prefersZh = (navigator.language || "").toLowerCase().startsWith("zh");
  if (navigator.language && prefersZh !== (lang === "zh")) {
    const other = document.getElementById("other");
    if (other) other.hidden = false;
  }
  // Keep the reader's place when switching language
  document.querySelectorAll("a[hreflang]").forEach((a) => a.addEventListener("click", () => { a.hash = location.hash; }));

  const ua = navigator.userAgent || "";
  const touch = navigator.maxTouchPoints > 0;
  const device =
    /Android/i.test(ua) ? "android" :
    /iPhone|iPod/.test(ua) ? "iphone" :
    (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) ? "ipad" :
    /CrOS/.test(ua) ? "chromeos" :
    /Windows/.test(ua) ? "windows" :
    /Macintosh|Mac OS X/.test(ua) ? "mac" :
    // An Android phone asking for the desktop site also says "Linux" and has touch, but its main pointer is a finger;
    // a Linux laptop with a touch screen still has a mouse or touchpad as its main pointer.
    (/Linux/.test(ua) && (!touch || matchMedia("(hover: hover) and (pointer: fine)").matches)) ? "linux" : "other";
  if (/FBAN|FBAV|FB_IAB|FBIOS|Instagram|\bLine\/|MicroMessenger/.test(ua)) document.getElementById("inapp").hidden = false;

  const rel = { rex: null, xb: null };
  const state = { rex: "loading", xb: "loading" };
  const mb = (n) => (n >= 1e7 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1)) + " MB";
  function day(s) {
    if (typeof s !== "string") return "";
    const d = new Date(s);
    if (isNaN(d)) return "";
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  const PATTERN = {
    apk: ["rex", /^ReX-[\w.]+\.apk$/],
    ipa: ["rex", /^ReX-[\w.]+-unsigned\.ipa$/],
    msi: ["xb", /^XenoBrex-[\w.]+-windows-x64\.msi$/],
    dmg: ["xb", /^XenoBrex-[\w.]+-macos-arm64\.dmg$/],
    appimage: ["xb", /^XenoBrex-[\w.]+-linux-x64\.AppImage$/],
    xbipa: ["xb", /^XenoBrex-[\w.]+-ipad-unsigned\.ipa$/],
  };
  function asset(kind) {
    const [key, re] = PATTERN[kind];
    const r = rel[key];
    if (!r) return null;
    const base = `https://github.com/${REPO[key]}/releases/download/${encodeURIComponent(r.tag_name)}/`;
    return r.assets.find((a) => a && typeof a.name === "string" && re.test(a.name) && a.browser_download_url === base + a.name &&
      a.state === "uploaded" && a.size !== 0) || null;
  }
  const repoOf = (kind) => REPO[PATTERN[kind][0]];
  const urlOf = (kind) => { const a = asset(kind); return a ? a.browser_download_url : LATEST(repoOf(kind)); };
  const sizeOf = (a) => (Number.isFinite(a.size) && a.size > 0 ? mb(a.size) : "");
  const metaOf = (a) => [a.name, sizeOf(a)].filter(Boolean).join(" · ");

  const verOf = (re) => { const m = ua.match(re); return m ? parseInt(m[1], 10) : 0; };
  const osVer = device === "android" ? (/Android 10; K\)/.test(ua) ? 0 : verOf(/Android (\d+)/)) :
    device === "iphone" || device === "ipad" ? verOf(/ OS (\d+)_/) : 0;
  const tooOld = (device === "android" && osVer > 0 && osVer < 10) || ((device === "iphone" || device === "ipad") && osVer > 0 && osVer < 15);

  const PLAN = {
    android: [["apk", true]],
    iphone: [["#ios", true, "iosSteps"], ["ipa"]],
    ipad: [["#ios", true, "iosStepsIpad"], ["ipa"], ["xbipa"]],
    windows: [["#xb", true, "xbList"], ["#rex", false, "phoneToo"]],
    mac: [["#xb", true, "xbList"], ["#rex", false, "phoneToo"]],
    linux: [["#xb", true, "xbList"], ["#rex", false, "phoneToo"]],
    chromeos: [["#downloads", true, "allDl"]],
    other: [["#downloads", true, "allDl"]],
  };
  const NEEDS = { android: ["rex"], iphone: ["rex"], ipad: ["rex", "xb"] };
  const NOTE = { android: "noteAndroid", iphone: "noteIos", ipad: "noteIos", windows: "noteWin", mac: "noteMacArch", linux: "noteArch", chromeos: "noteChromeos", other: "noteOther" };

  const box = document.getElementById("pick-actions");
  const pickLinks = (tooOld ? [["#rex-dl", true, "seeReq"]] : PLAN[device]).map(([target, primary, label]) => {
    const el = document.createElement("a");
    el.className = "btn big" + (primary ? " primary" : "");
    box.appendChild(el);
    return { el, target, label };
  });

  function render() {
    const t = T[lang];

    for (const key of ["rex", "xb"]) {
      document.getElementById(key + "-ver").textContent = rel[key] ? t.ver(rel[key].tag_name, day(rel[key].published_at)) : "";
    }
    for (const kind of ["apk", "ipa"]) {
      const a = asset(kind);
      const el = document.getElementById("rex-" + kind);
      el.href = urlOf(kind);
      el.textContent = a ? t.btn[kind] : t.via(t.name[kind]);
      document.getElementById(`rex-${kind}-meta`).textContent = a ? metaOf(a) : "";
    }
    for (const kind of ["msi", "dmg", "appimage", "xbipa"]) {
      const el = document.getElementById("xb-" + kind);
      const a = asset(kind);
      el.href = urlOf(kind);
      el.querySelector(".via").textContent = a ? "" : t.viaShort;
      el.title = a ? metaOf(a) : "";
    }

    document.getElementById("pick-device").textContent = t[device];
    for (const p of pickLinks) {
      if (p.target.startsWith("#")) {
        p.el.href = p.target;
        p.el.textContent = t[p.label];
      } else {
        const a = asset(p.target);
        p.el.href = urlOf(p.target);
        p.el.textContent = a ? t.dl(t.name[p.target]) : t.via(t.name[p.target]);
      }
    }
    let note = tooOld ? t.tooOld(device === "android" ? `Android ${osVer}` : device === "ipad" ? `iPadOS ${osVer}` : `iOS ${osVer}`) : t[NOTE[device]];
    if (!tooOld && device === "android") { const a = asset("apk"); if (a) note += " " + [rel.rex.tag_name, sizeOf(a)].filter(Boolean).join(" · "); }
    const failed = tooOld ? [] : (NEEDS[device] || []).filter((k) => state[k] === "failed").map((k) => (k === "rex" ? "ReX" : "XenoBrex"));
    if (failed.length) note += " " + t.fail(failed.join(lang === "en" ? " and " : "、"));
    document.getElementById("pick-note").textContent = note;
  }

  async function load(key) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO[key]}/releases/latest`, { headers: { Accept: "application/vnd.github+json" }, signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      if (!j || typeof j.tag_name !== "string" || !Array.isArray(j.assets)) throw new Error("bad response");
      rel[key] = j;
      state[key] = "ok";
    } catch (e) {
      state[key] = "failed";
    } finally {
      clearTimeout(timer);
      render();
    }
  }

  document.getElementById("copy").addEventListener("click", async () => {
    const og = document.querySelector('meta[property="og:url"]');
    const url = og ? og.content : location.origin + "/";
    const out = document.getElementById("copy-status");
    try {
      await navigator.clipboard.writeText(url);
      out.textContent = T[lang].copied;
    } catch (e) {
      out.textContent = `${T[lang].copyFail} ${url}`;
    }
  });

  if (typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
    document.querySelectorAll("[data-show]").forEach(button => {
      const gallery = document.getElementById(button.dataset.show);
      const dialog = document.createElement("dialog");
      gallery.before(dialog);
      dialog.append(gallery);
      dialog.setAttribute("aria-label", gallery.querySelector("strong").textContent);
      button.hidden = false;
      button.addEventListener("click", () => dialog.showModal());
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      gallery.querySelector(".close").addEventListener("click", () => dialog.close());
    });
  }
  render();
  load("rex");
  load("xb");
})();
