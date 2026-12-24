(() => {
  "use strict";

  const REPO = { rex: "xeno-hf/ReX", xb: "xeno-hf/XenoBrex" };
  const LATEST = (r) => `https://github.com/${r}/releases/latest`;
  const $ = (id) => document.getElementById(id);

  const T = {
    zh: {
      mix: ["太稀", "剛好", "太濃"],
      android: "Android",
      iphone: "iPhone",
      ipad: "iPad",
      windows: "Windows",
      mac: "Mac",
      linux: "Linux",
      chromeos: "Chromebook",
      other: "請選你的裝置",
      name: {"apk": "ReX", "ipa": "ReX IPA", "xbipa": "XenoBrex IPA", "msi": "XenoBrex（Windows x64）", "dmg": "XenoBrex（macOS Apple Silicon）", "appimage": "XenoBrex（Linux x64）"},
      viaShort: "開啟 GitHub",
      get: "下載",
      mine: "你的系統",
      iosSteps: "安裝步驟",
      iosStepsIpad: "安裝步驟",
      phoneToo: "手機版 ReX",
      allDl: "選擇版本",
      xbList: "下載 XenoBrex",
      noteIos: "iOS／iPadOS 15+，須用自己的 Apple ID 簽署。目前版本未在實機測試。",
      noteAndroid: "10 以上",
      noteWin: "僅限 x64。",
      seeReq: "看需求",
      noteChromeos: "沒有 ChromeOS 專用版。",
      noteOther: "",
      noteMacArch: "僅限 Apple Silicon（M 系列）。",
      noteArch: "僅限 x64。",
      copied: "已複製網址",
      copyFail: "複製失敗，請手動複製：",
      dl: (n) => `下載 ${n}`,
      via: (n) => `到 GitHub 下載 ${n}`,
      fail: (n) => `讀不到 ${n} 版本資訊。到 GitHub 下載。`,
      tooOld: (v) => (device === "ipad" ? `目前是 ${v}。ReX 和 XenoBrex 需 iPadOS 15+。` : device === "android" ? `目前是 ${v}。ReX 需 Android 10+。` : `目前是 ${v}。ReX 需 iOS 15+。`),
    },
    en: {
      mix: ["lean", "on target", "rich"],
      android: "Android",
      iphone: "iPhone",
      ipad: "iPad",
      windows: "Windows",
      mac: "Mac",
      linux: "Linux",
      chromeos: "Chromebook",
      other: "Pick your device",
      name: {"apk": "ReX", "ipa": "ReX IPA", "xbipa": "XenoBrex IPA", "msi": "XenoBrex (Windows x64)", "dmg": "XenoBrex (macOS Apple Silicon)", "appimage": "XenoBrex (Linux x64)"},
      viaShort: "Open GitHub",
      get: "Download",
      mine: "your system",
      iosSteps: "Install steps",
      iosStepsIpad: "Install steps",
      phoneToo: "ReX for phones",
      allDl: "Choose a version",
      xbList: "Get XenoBrex",
      noteIos: "iOS/iPadOS 15+. Sign with your own Apple ID. This build is untested on real devices.",
      noteAndroid: "10 or later",
      noteWin: "x64 only.",
      seeReq: "View requirements",
      noteChromeos: "No ChromeOS build.",
      noteOther: "",
      noteMacArch: "Apple Silicon (M-series) only.",
      noteArch: "x64 only.",
      copied: "Link copied",
      copyFail: "Copy failed. Copy the link manually:",
      dl: (n) => `Download ${n}`,
      via: (n) => `Get ${n} on GitHub`,
      fail: (n) => `Couldn’t load release info for ${n}. Download on GitHub.`,
      tooOld: (v) => (device === "ipad" ? `You have ${v}. ReX and XenoBrex require iPadOS 15+.` : device === "android" ? `You have ${v}. ReX requires Android 10+.` : `You have ${v}. ReX requires iOS 15+.`),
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

  const box = $("pick-actions");
  const pickLinks = (tooOld ? [[device === "ipad" ? "#downloads" : "#rex-dl", true, "seeReq"]] : PLAN[device]).map(([target, primary, label]) => {
    const el = document.createElement("a");
    el.className = "btn" + (primary ? " primary" : "");
    box.appendChild(el);
    return { el, target, label };
  });
  // These devices can download straight from here, so the tested scope has to be one tap away
  $("pick-risk").hidden = !["android", "iphone", "ipad"].includes(device);
  if (device === "ipad") $("pick-risk").href = "#downloads";
  document.querySelectorAll(".files li").forEach((li) => {
    if (tooOld || !li.dataset.for.split(" ").includes(device)) return;
    li.classList.add("mine");
    li.querySelector("b").dataset.mine = T[lang].mine;
    li.parentNode.prepend(li);
  });

  function render() {
    const t = T[lang];
    for (const key of ["rex", "xb"]) $(key + "-ver").textContent = rel[key] ? rel[key].tag_name : "";
    for (const [kind, id] of [["apk", "rex-apk"], ["ipa", "rex-ipa"], ["msi", "xb-msi"], ["dmg", "xb-dmg"], ["appimage", "xb-appimage"], ["xbipa", "xb-xbipa"]]) {
      const a = asset(kind);
      $(id).href = urlOf(kind);
      $(id).textContent = a ? t.get : t.viaShort;
      $(id).setAttribute("aria-label", `${$(id).textContent} ${id.startsWith("rex") ? "ReX" : "XenoBrex"} ${$(id).closest("li").querySelector("b").textContent}`);
      $(id + "-meta").textContent = a ? metaOf(a) : "";
    }
    $("pick-device").textContent = t[device];
    for (const p of pickLinks) {
      const a = p.target.startsWith("#") ? null : asset(p.target);
      p.el.href = p.target.startsWith("#") ? p.target : urlOf(p.target);
      p.el.textContent = p.target.startsWith("#") ? t[p.label] : a ? t.dl(t.name[p.target]) : t.via(t.name[p.target]);
    }
    let note = tooOld ? t.tooOld(device === "android" ? `Android ${osVer}` : device === "ipad" ? `iPadOS ${osVer}` : `iOS ${osVer}`) : t[NOTE[device]];
    if (!tooOld && device === "android") { const a = asset("apk"); if (a) note += " · " + [rel.rex.tag_name, sizeOf(a)].filter(Boolean).join(" · "); }
    const failed = tooOld ? [] : (NEEDS[device] || []).filter((k) => state[k] === "failed").map((k) => (k === "rex" ? "ReX" : "XenoBrex"));
    if (failed.length) note += " " + t.fail(failed.join(lang === "en" ? " and " : "、"));
    $("pick-note").textContent = note;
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

  render();
  load("rex");
  load("xb");

  // Themes
  const themes = [...document.querySelectorAll("[data-set]")];
  const setTheme = (name) => {
    document.documentElement.dataset.theme = name;
    themes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.set === name)));
    try { localStorage.setItem("theme", name); } catch (e) {}
    paintScope();
  };
  themes.forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.set)));

  // Gauge: 0 at the bottom, 10 at the right, like the dashboard in the app
  const NS = "http://www.w3.org/2000/svg";
  const N = 90, RED = 9.5;
  const at = (f, r) => { const a = ((90 + 270 * f) * Math.PI) / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  const segs = [];
  for (let i = 0; i < N; i++) {
    const a = i / N + 0.0012, b = (i + 1) / N - 0.0012, p = document.createElementNS(NS, "path");
    p.setAttribute("d", `M${at(a, 158)}L${at(a, 194)}A194 194 0 0 1 ${at(b, 194)}L${at(b, 158)}Z`);
    if (i / N >= RED / 10) p.classList.add("hot");
    $("segs").append(p); segs.push(p);
  }
  for (let i = 0; i <= 10; i++) {
    const [x, y] = at(i / 10, 134), t = document.createElementNS(NS, "text");
    t.setAttribute("x", x); t.setAttribute("y", y + 7); t.setAttribute("text-anchor", "middle"); t.classList.add("n");
    if (i >= RED) t.classList.add("hot");
    t.textContent = i; $("nums").append(t);
  }

  // A 125 cc scooter, worked out from published figures: engine torque, belt drive, clutch, weight and drag.
  const ride = (() => {
    const WHEEL = 0.236, MASS = 212, LOW = 19.5, HIGH = 8.8, IDLE = 1600, EFF = 0.88;
    const TORQUE = [[1000, 5], [2000, 7], [3000, 8.6], [4000, 9.8], [5000, 10.6], [6000, 11], [7000, 11], [8000, 10.7], [8500, 10.05], [9000, 9.4], [9500, 8.5], [10000, 6.5]];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const torque = (n) => { let i = 0; while (i < TORQUE.length - 2 && n > TORQUE[i + 1][0]) i++; const [a, b] = [TORQUE[i], TORQUE[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((n - a[0]) / (b[0] - a[0]), 0, 1); };
    // x = fuel / best fuel. Too lean costs more than too rich.
    const burn = (x) => { const e = Math.abs(1 - x); return clamp(x < 1 ? 1 - 0.4 * e - 7 * e * e : 1 - 0.15 * e - 3.5 * e * e, 0.3, 1); };
    // s = {v (m/s), rpm}; tps 0–100
    function step(s, tps, x, brake, dt) {
      const t = tps / 100, k = (60 / (2 * Math.PI)) / WHEEL, wheel = s.v * k;
      // Below 6% the engine revs freely, short of where the clutch bites
      const slip = t < 0.06 ? IDLE + 25540 * t : 2700 + 3100 * Math.pow(t, 0.7);
      let want;
      if (t < 0.03) want = wheel * HIGH > 2800 ? wheel * HIGH : slip;
      else {
        // More torque holds the belt drive at higher revs, so poor fuelling also costs rpm
        const shift = Math.min(9600, 3700 + 3450 * Math.pow(t, 0.55) + 33 * s.v * 3.6 * t - 5500 * (1 - burn(x)) * t);
        // From clutch bite to belt shift in one smooth climb
        want = Math.max(wheel * HIGH, slip + Math.max(0, shift - slip) * (1 - Math.exp(-s.v / 5)));
      }
      s.rpm += (want - s.rpm) * (1 - Math.exp(-dt / (want > s.rpm ? 0.16 : 0.3)));
      const load = (1 - Math.exp(-3 * t * Math.pow(8000 / Math.max(s.rpm, 2500), 0.6))) / (1 - Math.exp(-3));
      const ratio = Math.min(LOW, s.rpm / Math.max(wheel, 1));
      const grip = clamp((s.rpm - 3000) / 900, 0, 1);
      const drive = t < 0.03 ? 0 : (torque(s.rpm) * clamp(load, 0, 1) * burn(x) * EFF * ratio * grip) / WHEEL;
      const drag = s.v > 0.02 ? 35 + 0.3 * s.v * s.v + (t < 0.03 ? 60 : 0) + (brake ? MASS * 5.2 : 0) : 0;
      s.v = Math.max(0, s.v + ((drive - drag) / MASS) * dt);
      return s;
    }
    return { step, IDLE };
  })();

  // Fuel map. BEST is what the demo engine wants; the map starts too rich low down and too lean up top.
  const RPM = Array.from({ length: 12 }, (_, i) => 800 * (i + 1));
  const TPS = [0, 2, 5, 10, 20, 40, 60, 80, 100];
  let cells = TPS.map((t, r) => RPM.map((n, c) => 100 + Math.round(7 * Math.sin(c / 2.6) * (r / 8) - 5 * Math.cos(r / 2) * (c < 5 ? 1 : 0.3))));
  const OFF = [0, 0, -4, -6, -6, 2, 8, 12, 12, 10, 8, 6];
  const BEST = cells.map((row, r) => row.map((v, c) => v + Math.round((OFF[c] * Math.max(0, r - 1)) / 14) * 2));
  let seen = cells.map((row) => row.map(() => null));
  const map = $("map"), td = [];
  const head = map.createTHead().insertRow(), body = map.createTBody();
  const th = (row, text, scope) => { const e = document.createElement("th"); e.scope = scope; e.textContent = text; row.append(e); };
  th(head, "% \\ rpm", "col");
  RPM.forEach((n) => th(head, n, "col"));
  TPS.forEach((t, r) => {
    const row = body.insertRow(); th(row, t, "row");
    td.push(RPM.map((n, c) => { const e = row.insertCell(); e.tabIndex = -1; e.setAttribute("role", "gridcell"); e.dataset.rc = r + "," + c; return e; }));
  });
  let from = [7, 7], to = [8, 11], active = td[7][7];
  active.tabIndex = 0;
  const activate = (p) => { active.tabIndex = -1; active = td[p[0]][p[1]]; active.tabIndex = 0; };
  const undo = [];
  const inSel = (r, c) => r >= Math.min(from[0], to[0]) && r <= Math.max(from[0], to[0]) && c >= Math.min(from[1], to[1]) && c <= Math.max(from[1], to[1]);
  // 0 lean, 1 on target (within 1.5%), 2 rich
  const kind = (x) => { const k = Math.round(x * 200); return k < 197 ? 0 : k > 203 ? 2 : 1; };
  const word = (x) => T[lang].mix[kind(x)];
  function paint(e, x, v) {
    const off = x === null ? 0 : Math.abs(1 - x), a = x === null ? 0 : kind(x) === 1 ? 0.42 : Math.min(0.5, 0.16 + off * 3);
    e.style.backgroundImage = a ? `linear-gradient(${kind(x) === 1 ? "rgba(31,168,119," : kind(x) === 0 ? "rgba(224,134,42," : "rgba(59,123,234,"}${a.toFixed(3)}) 0 0)` : "none";
    if (x === null) e.removeAttribute("aria-label"); else e.setAttribute("aria-label", `${v}, ${word(x)}`);
  }
  function drawMap() {
    cells.forEach((row, r) => row.forEach((v, c) => {
      const e = td[r][c], x = seen[r][c];
      if (e.textContent !== String(v)) e.textContent = v;
      paint(e, x, v);
      e.setAttribute("aria-selected", String(inSel(r, c)));
    }));
    document.querySelector('[data-op="undo"]').disabled = !undo.length;
    document.querySelector('[data-op="smooth"]').disabled = (Math.abs(from[0] - to[0]) + 1) * (Math.abs(from[1] - to[1]) + 1) < 3;
  }
  const rc = (e) => e && e.dataset && e.dataset.rc ? e.dataset.rc.split(",").map(Number) : null;
  // Mouse and pen drag a range. With a finger, dragging scrolls the page, so tap two corners instead.
  const hint = $("map-hint");
  const again = (on) => { hint.classList.toggle("go", on); if (on) $("lap-said").textContent = hint.querySelector(".again").textContent; };
  let drag = null, corner = false, finger = false;
  map.addEventListener("pointerdown", (e) => {
    const p = rc(e.target);
    if (drag === null) { finger = e.pointerType === "touch"; hint.classList.toggle("touch", finger); hint.classList.toggle("mouse", !finger); }
    if (!p || drag !== null || finger || e.button) return;
    drag = e.pointerId; corner = false; activate(p);
    if (!e.shiftKey) from = p;
    to = p; drawMap();
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerId !== drag) return;
    const p = rc(document.elementFromPoint(e.clientX, e.clientY));
    if (p && (p[0] !== to[0] || p[1] !== to[1])) { to = p; drawMap(); }
  });
  map.addEventListener("click", (e) => {
    const p = rc(e.target);
    if (!p || !finger) return;
    activate(p);
    if (!corner) from = p;
    to = p; corner = !corner; drawMap();
  });
  map.addEventListener("keydown", (e) => {
    const p = rc(e.target), d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!p || e.ctrlKey || e.metaKey || e.altKey) return;
    if (d) {
      e.preventDefault();
      const q = [Math.max(0, Math.min(8, p[0] + d[0])), Math.max(0, Math.min(11, p[1] + d[1]))];
      if (!e.shiftKey) from = q; to = q;
      corner = false; activate(q); active.focus(); drawMap();
    } else if (e.key === "+" || e.key === "=") { e.preventDefault(); change("2"); } else if (e.key === "-") { e.preventDefault(); change("-2"); }
  });
  function change(op) {
    settle();
    if (op === "undo") { if (undo.length) [cells, seen] = undo.pop(); wake(); return drawMap(); }
    undo.push([cells, seen]); if (undo.length > 50) undo.shift();
    const old = cells;
    cells = old.map((row, r) => row.map((v, c) => {
      if (!inSel(r, c)) return v;
      if (op !== "smooth") return Math.max(50, Math.min(150, v + Number(op)));
      let sum = 0, n = 0;
      for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (old[y] && old[y][x] !== undefined) { sum += old[y][x]; n++; }
      return Math.round(sum / n);
    }));
    // A changed cell has to be ridden again before its colour means anything
    seen = seen.map((row, r) => row.map((x, c) => (cells[r][c] === old[r][c] ? x : null)));
    drawMap(); again(true); wake();
  }
  document.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => change(b.dataset.op)));

  // Throttle → rpm, speed, crosshair, trace. Runs only while something moves.
  const throttle = $("tps"), cross = $("cross"), scope = $("scope");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const s = { v: 0, rpm: ride.IDLE };
  let target = 0, tps = 0, keys = false, held = null, last = 0, raf = 0, stamp = 0, spoke = 0, lap = null, best = Infinity;
  const trace = [];
  const pos = (axis, v) => { let i = 0; while (i < axis.length - 2 && v > axis[i + 1]) i++; return i + Math.max(0, Math.min(1, (v - axis[i]) / (axis[i + 1] - axis[i]))); };
  const mixAt = (x, y) => {
    const c = Math.min(10, Math.floor(x)), r = Math.min(7, Math.floor(y)), fx = x - c, fy = y - r, q = (a, b) => cells[a][b] / BEST[a][b];
    return (q(r, c) * (1 - fx) + q(r, c + 1) * fx) * (1 - fy) + (q(r + 1, c) * (1 - fx) + q(r + 1, c + 1) * fx) * fy;
  };
  // The nearest cell shows the live mixture, then keeps the reading taken closest to its centre
  const fine = (x) => Math.round(x * 200) / 200;
  let near = null;
  function put(r, c, m) {
    if (seen[r][c] === m) return;
    seen = seen.slice(); seen[r] = seen[r].slice(); seen[r][c] = m; paint(td[r][c], m, cells[r][c]);
  }
  const settle = () => { if (near) put(near.r, near.c, near.m); near = null; };
  function visit(x, y) {
    const r = Math.round(y), c = Math.round(x), m = fine(mixAt(x, y)), d = (x - c) ** 2 + (y - r) ** 2;
    if (!near || near.r !== r || near.c !== c) { settle(); near = { r, c, m, d }; } else if (d <= near.d) { near.m = m; near.d = d; }
    put(r, c, m);
  }
  function drawCross() {
    const x = pos(RPM, s.rpm), y = pos(TPS, tps), a = td[Math.floor(y)][Math.floor(x)], b = td[Math.min(8, Math.floor(y) + 1)][Math.min(11, Math.floor(x) + 1)];
    const w = a.offsetWidth, h = a.offsetHeight;
    cross.style.width = w + 6 + "px"; cross.style.height = h + 6 + "px";
    cross.style.transform = `translate(${a.offsetLeft + (b.offsetLeft - a.offsetLeft) * (x % 1) - 3}px,${a.offsetTop + (b.offsetTop - a.offsetTop) * (y % 1) - 3}px)`;
  }
  function paintScope() {
    const w = scope.clientWidth, h = scope.clientHeight, k = devicePixelRatio || 1, g = scope.getContext("2d");
    if (!w || !g) return;
    if (scope.width !== Math.round(w * k) || scope.height !== Math.round(h * k)) { scope.width = Math.round(w * k); scope.height = Math.round(h * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    const css = getComputedStyle(document.documentElement);
    for (const [i, color, width] of [[1, css.getPropertyValue("--muted"), 1.5], [0, css.getPropertyValue("--brand"), 2.5]]) {
      g.beginPath(); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = "round";
      trace.forEach((p, n) => g.lineTo(w - (trace.length - 1 - n) * (w / 240), h - 6 - p[i] * (h - 12)));
      g.stroke();
    }
  }
  function draw() {
    const lit = Math.round((s.rpm / 10000) * N), x = fine(mixAt(pos(RPM, s.rpm), pos(TPS, tps))), aim = 14.2 - 1.4 * Math.max(0, Math.min(1, (tps - 20) / 50));
    segs.forEach((p, i) => p.classList.toggle("on", i < lit));
    $("g-rpm").textContent = (s.rpm / 1000).toFixed(1); $("g-spd").textContent = Math.floor(s.v * 3.6);
    $("g-tps").textContent = Math.round(tps) + "%"; throttle.style.setProperty("--v", tps + "%");
    $("afr").textContent = (aim / x).toFixed(1); $("afr-is").textContent = word(x);
    if (lap && lap.full) $("lap").textContent = lap.t.toFixed(1);
    drawCross(); paintScope();
  }
  const speak = () => throttle.setAttribute("aria-valuetext", `${Math.round(tps)}%, ${Math.round(s.rpm / 100) * 100} r/min, ${Math.floor(s.v * 3.6)} km/h`);
  const cancel = () => { lap = null; $("lap").textContent = "–"; again(true); };
  const aim = (v) => { target = v; if (!lap) return; if (lap.full) { if (v < 90) cancel(); } else if (v < 20) lap = null; };
  function step(now) {
    // The frame time can be slightly earlier than the wake-up time
    const dt = Math.max(0, Math.min(0.25, (now - last) / 1000)); last = now;
    if (lap === null && s.v < 0.1 && target >= 20) { lap = { t: 0, full: false }; $("lap").textContent = "–"; }
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      tps += (target - tps) * (1 - Math.exp(-h / 0.07));
      const x = pos(RPM, s.rpm), y = pos(TPS, tps);
      ride.step(s, tps, mixAt(x, y), target === 0 && s.v > 0, h);
      visit(x, y);
      if (!lap) continue;
      lap.t += h;
      if (!lap.full) { if (target >= 90) { lap.full = true; again(false); } else if (lap.t > 1) lap = null; }
      else if (lap.t > 30) cancel();
      else if (s.v * 3.6 >= 60) {
        best = Math.min(best, lap.t);
        $("lap").textContent = lap.t.toFixed(2); $("best").textContent = best.toFixed(2);
        $("lap-said").textContent = `0–60: ${lap.t.toFixed(2)}`; lap = null;
      }
    }
    if (held === null && !keys) throttle.value = tps;
    if (now - stamp > 33) { stamp = now; trace.push([s.rpm / 10000, tps / 100]); if (trace.length > 241) trace.shift(); }
    visit(pos(RPM, s.rpm), pos(TPS, tps));
    draw();
    const was = step.was || {}, moving = Math.abs(s.v - (was.v || 0)) > 0.06 * dt || Math.abs(s.rpm - (was.rpm || 0)) > 25 * dt;
    step.was = { v: s.v, rpm: s.rpm };
    if (now - spoke > 2000) { spoke = now; speak(); }
    if (held !== null || lap || Math.abs(tps - target) > 0.2 || moving || dt === 0) { raf = requestAnimationFrame(step); return; }
    raf = 0; speak();
  }
  // The opening blip must not leave the first real run rolling
  let intro = true;
  const takeOver = () => { if (intro) { intro = false; s.v = 0; s.rpm = ride.IDLE; tps = target = 0; lap = null; settle(); } };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  // A finger or mouse button springs back when it lets go. From the keyboard the value stays until focus leaves.
  const letGo = () => { held = null; keys = false; aim(0); wake(); };
  let released = -1e9;
  const release = (e) => { if (e.pointerId === held) { released = performance.now(); letGo(); } };
  throttle.addEventListener("pointerdown", (e) => { if (held === null && !e.button) { takeOver(); held = e.pointerId; keys = false; wake(); } });
  throttle.addEventListener("keydown", (e) => { if (held === null && /^(Arrow|Page|Home|End)/.test(e.key)) { takeOver(); if (!keys) throttle.value = Math.round(target); keys = true; } });
  throttle.addEventListener("input", () => {
    const v = Number(throttle.value);
    // Screen readers set the value without a key or pointer event: treat it like the keyboard
    if (held === null && !keys) {
      if (performance.now() - released < 300) { wake(); return; }
      takeOver(); keys = true; throttle.value = v; throttle.focus({ preventScroll: true });
    }
    aim(v); wake();
  });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { release(e); if (e.pointerId === drag) drag = null; });
  throttle.addEventListener("lostpointercapture", release);
  throttle.addEventListener("blur", letGo);
  addEventListener("blur", () => { drag = null; if (held !== null) letGo(); });
  addEventListener("resize", () => { if (!raf) draw(); });

  // Someone has already been out for a ride on this map
  for (const [p, sec] of [[30, 5], [60, 5], [0, 1.5], [100, 7], [20, 3], [45, 6], [80, 7]]) for (let i = 0; i < sec * 60; i++) {
    tps += (p - tps) * 0.2;
    const x = pos(RPM, s.rpm), y = pos(TPS, tps);
    ride.step(s, tps, mixAt(x, y), false, 1 / 60);
    if (i % 3 === 0) visit(x, y);
  }
  s.v = 0; s.rpm = ride.IDLE; tps = 0;
  drawMap();
  let theme = "emerald";
  try { theme = localStorage.getItem("theme") || theme; } catch (e) {}
  setTheme(["emerald", "ruby", "topaz"].includes(theme) ? theme : "emerald");
  draw();
  if (document.fonts) document.fonts.ready.then(() => { if (!raf) draw(); });
  // One short blip so it is clear the page responds
  if (!calm) new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect(); if (!intro) return;
    target = 45; wake(); setTimeout(() => { if (intro) { target = 0; wake(); } }, 1100);
  }, { threshold: 0.6 }).observe($("gauge"));

  // Install steps
  const ticks = [...document.querySelectorAll(".steps input")];
  try { (localStorage.getItem("ios-steps") || "").split("").forEach((v, i) => { if (ticks[i]) ticks[i].checked = v === "1"; }); } catch (e) {}
  ticks.forEach((t) => t.addEventListener("change", () => { try { localStorage.setItem("ios-steps", ticks.map((x) => (x.checked ? 1 : 0)).join("")); } catch (e) {} }));
})();
