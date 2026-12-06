/* Quant Audit Studio - Zero-dependency vanilla ES6 client logic */

const PRESETS = {
  healthy: [
    "2025-01-06, 4.8", "2025-01-09, -2.1", "2025-01-14, 6.4", "2025-01-20, 3.2",
    "2025-02-05, -1.9", "2025-02-10, 8.1", "2025-02-17, -2.6", "2025-02-21, 5.5",
    "2025-03-03, 2.4", "2025-03-10, -2.3", "2025-03-17, 7.6", "2025-03-24, 3.9",
    "2025-04-02, -3.1", "2025-04-09, 6.8", "2025-04-16, 4.2", "2025-04-22, -1.6"
  ].join("\n"),
  outlier: [
    "2025-01-06, 42.0", "2025-01-12, -2.5", "2025-01-18, -3.1", "2025-01-25, -1.9",
    "2025-02-07, 1.2", "2025-02-14, -2.4", "2025-02-21, -1.8", "2025-02-28, 0.8",
    "2025-03-07, -2.7", "2025-03-14, -1.4", "2025-03-21, 1.5", "2025-03-28, -2.2"
  ].join("\n"),
  volatile: [
    "2025-01-06, 600120, 12.5", "2025-01-06, 002065, -3.2", "2025-01-06, 603025, 4.1",
    "2025-01-14, 002049, -4.5", "2025-01-14, 600570, 9.8", "2025-01-14, 002230, 2.2",
    "2025-02-06, 600378, 15.0", "2025-02-06, 002096, -2.8", "2025-02-06, 600446, 5.4",
    "2025-02-18, 603660, 8.2", "2025-02-18, 002111, 3.7", "2025-02-18, 600131, -5.1",
    "2025-03-04, 002350, 10.4", "2025-03-04, 603160, 1.9", "2025-03-18, 002935, 6.8"
  ].join("\n"),
};

const CLOCK_PRESETS = {
  valid: [
    "2025-02-05,09:35:00,BUY,600000,100,0",
    "2025-02-06,09:25:00,SELL,600000,100,0",
    "2025-02-06,09:33:00,BUY,000001,100,0",
  ].join("\n"),
  leak: [
    "2025-02-05,14:55:00,BUY,600000,100,0",
    "2025-02-06,09:33:00,BUY,000001,100,0",
    "2025-02-06,14:55:00,SELL,600000,100,0",
  ].join("\n"),
  t1: [
    "2025-02-05,09:33:00,BUY,600000,100,0",
    "2025-02-05,14:55:00,SELL,600000,100,1",
  ].join("\n"),
};

const I18N = {
  en: {
    subtitle: "Zero-Backend Client-Side Forensics & Microstructure Precision Lab",
    tab1: "1. Limit & IEEE-754 Lab",
    tab2: "2. Outlier & Monte Carlo",
    tab3: "3. T+1 & Cash Clock",
    limHeading: "Exchange Half-Up vs. Naive Binary Float",
    limDesc: "Standard binary floating-point math frequently misprices *.x5 limit-down prices by 0.01 RMB. Test any pre-close price or pick a detected trap below.",
    lblPre: "Pre-Close Price (RMB)",
    lblBoard: "Trading Board",
    lblRef: "Live Ask1 / Bid1 Ref (for 2% Cage)",
    exactUp: "Exact Up Limit",
    exactDown: "Exact Down Limit",
    buyCage: "Buy 2% Price Cage Max",
    sellCage: "Sell 2% Price Cage Min",
    trapHeading: "1-Cent Float Trap Scanner",
    trapDesc: "Click any row to load that price into the precision inspector.",
    scanBtn: "Scan 1.00 - 30.00",
    forHeading: "Trade Log & Stress Controls",
    runForBtn: "Run Forensic Audit",
    clkHeading: "Physical Execution Clock & T+1 Audit",
    clkDesc: "Verify whether simulated fills respect A-share T+1 settlement and physical intraday cash release windows.",
    runClkBtn: "Audit Physical Clock",
  },
  zh: {
    subtitle: "纯浏览器本地运行的量化取证审计与微观精度实验室",
    tab1: "1. 涨跌停 1 分钱陷阱",
    tab2: "2. 离群压测与蒙特卡洛",
    tab3: "3. T+1 与物理资金时钟",
    limHeading: "交易所精确四舍五入 vs. 二进制浮点误差",
    limDesc: "常规浮点 round() 在 *.x5 价位常将跌停价少算 1 分钱。输入任意昨收价或点击右侧扫出的陷阱价格查看对比。",
    lblPre: "昨收价 (元)",
    lblBoard: "交易板块涨跌幅",
    lblRef: "盘口卖一/买一基准价 (算 2% 笼子)",
    exactUp: "精确涨停价",
    exactDown: "精确跌停价",
    buyCage: "买入 2% 笼子上限",
    sellCage: "卖出 2% 笼子下限",
    trapHeading: "1 分钱浮点误差扫描器",
    trapDesc: "点击任意行可自动载入左侧计算器验证。",
    scanBtn: "扫描 1.00 至 30.00",
    forHeading: "交易明细与压测控制",
    runForBtn: "运行取证压测",
    clkHeading: "物理资金释放时钟与 T+1 审计",
    clkDesc: "检查回测成交记录是否严格遵守 A 股 T+1 制度与盘中资金时间顺序。",
    runClkBtn: "运行物理时钟审计",
  },
};

let currentLang = "en";

function exactHalfUpCents(preCents, numFactor) {
  // Use exact integer arithmetic to mirror Python Decimal(..., ROUND_HALF_UP).
  // preCents is integer cents (e.g. 1145), numFactor is integer percent ratio (e.g. 110 or 90).
  const scaled = preCents * numFactor; // exact integer in 0.0001 RMB units
  const rem = scaled % 100;
  const base = Math.floor(scaled / 100);
  return (rem >= 50 ? base + 1 : base) / 100;
}

function naiveFloatRound(val) {
  return Math.round(val * 100) / 100;
}

function updateLimitLab() {
  const preVal = parseFloat(document.getElementById("input-preclose").value) || 10.0;
  const pct = parseInt(document.getElementById("input-board").value, 10) || 10;
  const refVal = parseFloat(document.getElementById("input-refpx").value) || preVal;

  const preCents = Math.round(preVal * 100);
  const exactUp = exactHalfUpCents(preCents, 100 + pct);
  const exactDown = exactHalfUpCents(preCents, 100 - pct);

  const naiveUp = naiveFloatRound(preVal * (1 + pct / 100));
  const naiveDown = naiveFloatRound(preVal * (1 - pct / 100));

  const buyPct = Math.floor(refVal * 1.02 * 100 + 1e-7) / 100;
  const buyTick = exactHalfUpCents(Math.round(refVal * 100) + 10, 100);
  const buyCage = Math.min(Math.max(buyPct, buyTick), exactUp);

  const sellPct = Math.ceil(refVal * 0.98 * 100 - 1e-7) / 100;
  const sellTick = Math.max(0.01, exactHalfUpCents(Math.round(refVal * 100) - 10, 100));
  const sellCage = Math.max(Math.min(sellPct, sellTick), exactDown);

  const upMiss = Math.abs(exactUp - naiveUp) >= 0.005;
  const dnMiss = Math.abs(exactDown - naiveDown) >= 0.005;

  document.getElementById("res-exact-up").textContent = exactUp.toFixed(2);
  document.getElementById("res-float-up").textContent = `Float: ${naiveUp.toFixed(2)}${upMiss ? " (Mismatch)" : ""}`;
  document.getElementById("res-exact-down").textContent = exactDown.toFixed(2);
  document.getElementById("res-float-down").textContent = `Float: ${naiveDown.toFixed(2)}${dnMiss ? " (Mismatch)" : ""}`;
  document.getElementById("res-buy-cage").textContent = buyCage.toFixed(2);
  document.getElementById("res-sell-cage").textContent = sellCage.toFixed(2);

  const box = document.getElementById("lim-alert-box");
  if (upMiss || dnMiss) {
    box.className = "alert-banner warning";
    box.textContent = currentLang === "zh"
      ? `发现 1 分钱浮点舍入偏差！精确跌停价 ${exactDown.toFixed(2)}，常规浮点算出 ${naiveDown.toFixed(2)}。`
      : `IEEE-754 1-cent mismatch detected! Exact ${exactUp.toFixed(2)}/${exactDown.toFixed(2)} vs float ${naiveUp.toFixed(2)}/${naiveDown.toFixed(2)}.`;
  } else {
    box.className = "alert-banner success";
    box.textContent = currentLang === "zh"
      ? "当前价位无 1 分钱浮点误差，两种口径一致。"
      : "No rounding divergence at this exact price point.";
  }
}

function scanFloatTraps() {
  const pct = parseInt(document.getElementById("input-board").value, 10) || 10;
  const tbody = document.getElementById("trap-tbody");
  tbody.innerHTML = "";
  let count = 0;

  for (let cents = 100; cents <= 3000; cents += 1) {
    const pre = cents / 100;
    const exactUp = exactHalfUpCents(cents, 100 + pct);
    const exactDn = exactHalfUpCents(cents, 100 - pct);
    const naiveUp = naiveFloatRound(pre * (1 + pct / 100));
    const naiveDn = naiveFloatRound(pre * (1 - pct / 100));
    const upMiss = Math.abs(exactUp - naiveUp) >= 0.005;
    const dnMiss = Math.abs(exactDn - naiveDn) >= 0.005;
    if (upMiss || dnMiss) {
      const tr = document.createElement("tr");
      const flag = upMiss && dnMiss ? "Up + Down" : upMiss ? "Up Limit" : "Down Limit";
      tr.innerHTML = `<td>${pre.toFixed(2)}</td><td>${exactUp.toFixed(2)} / ${exactDn.toFixed(2)}</td><td>${naiveUp.toFixed(2)} / ${naiveDn.toFixed(2)}</td><td class="amber">${flag}</td>`;
      tr.addEventListener("click", () => {
        document.getElementById("input-preclose").value = pre.toFixed(2);
        document.getElementById("input-refpx").value = pre.toFixed(2);
        updateLimitLab();
      });
      tbody.appendChild(tr);
      count += 1;
      if (count >= 40) break;
    }
  }
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseTradeCSV(text) {
  const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const dailyGroups = new Map();
  for (const line of lines) {
    if (line.toLowerCase().startsWith("date")) continue;
    const parts = line.split(",").map((s) => s.trim());
    let day = "";
    let ret = NaN;
    if (parts.length === 1) {
      day = String(dailyGroups.size + 1);
      ret = parseFloat(parts[0]);
    } else if (parts.length === 2) {
      day = parts[0];
      ret = parseFloat(parts[1]);
    } else {
      day = parts[0];
      ret = parseFloat(parts[parts.length - 1]);
    }
    if (!Number.isFinite(ret)) continue;
    if (!dailyGroups.has(day)) dailyGroups.set(day, []);
    dailyGroups.get(day).push(ret);
  }
  return Array.from(dailyGroups.values());
}

function navCurve(rets) {
  const curve = [100.0];
  let nav = 100.0;
  for (const r of rets) {
    nav *= 1 + r / 100;
    curve.push(nav);
  }
  return curve;
}

function erfcApprox(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const ans = t * Math.exp(
    -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277))))))))
  );
  return x >= 0 ? ans : 2 - ans;
}

function drawEquityChart(fullCurve, ex1Curve, ex2Curve) {
  const canvas = document.getElementById("canvas-equity");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const allVals = [...fullCurve, ...ex1Curve, ...ex2Curve];
  const minV = Math.min(...allVals) * 0.96;
  const maxV = Math.max(...allVals) * 1.04;
  const pad = { l: 48, r: 16, t: 24, b: 28 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;

  const yOf = (v) => pad.t + plotH - ((v - minV) / Math.max(1e-6, maxV - minV)) * plotH;
  const xOf = (i, len) => pad.l + (i / Math.max(1, len - 1)) * plotW;

  // Baseline 100
  const y100 = yOf(100);
  ctx.strokeStyle = "#334155";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pad.l, y100);
  ctx.lineTo(W - pad.r, y100);
  ctx.stroke();
  ctx.setLineDash([]);

  const drawLine = (arr, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    arr.forEach((v, i) => {
      const x = xOf(i, arr.length);
      const y = yOf(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  drawLine(ex2Curve, "#f59e0b");
  drawLine(ex1Curve, "#38bdf8");
  drawLine(fullCurve, "#10b981");

  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px monospace";
  ctx.fillText("100", 12, y100 + 4);
  ctx.fillStyle = "#10b981";
  ctx.fillText("Full", pad.l + 8, 16);
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("Ex-Top1", pad.l + 55, 16);
  ctx.fillStyle = "#f59e0b";
  ctx.fillText("Ex-Top2", pad.l + 125, 16);
}

function drawHistogram(outcomes, observed) {
  const canvas = document.getElementById("canvas-mc");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const minV = Math.min(...outcomes);
  const maxV = Math.max(...outcomes);
  const bins = 22;
  const counts = new Array(bins).fill(0);
  const span = Math.max(1e-6, maxV - minV);
  for (const x of outcomes) {
    const idx = Math.min(bins - 1, Math.floor(((x - minV) / span) * bins));
    counts[idx] += 1;
  }
  const maxC = Math.max(...counts, 1);
  const pad = { l: 24, r: 20, t: 24, b: 30 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const barW = plotW / bins;

  counts.forEach((c, i) => {
    const h = (c / maxC) * plotH;
    const binMid = minV + ((i + 0.5) / bins) * span;
    ctx.fillStyle = binMid >= 0 ? "#10b98199" : "#ef444499";
    ctx.fillRect(pad.l + i * barW + 1, pad.t + plotH - h, Math.max(2, barW - 2), h);
  });

  // Observed line
  const obsX = pad.l + ((Math.min(maxV, Math.max(minV, observed)) - minV) / span) * plotW;
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(obsX, pad.t);
  ctx.lineTo(obsX, pad.t + plotH);
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px monospace";
  ctx.fillText(`${minV.toFixed(1)}%`, pad.l, H - 10);
  ctx.fillText(`${maxV.toFixed(1)}%`, W - pad.r - 45, H - 10);
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(`Obs ${observed.toFixed(1)}%`, Math.min(W - 90, Math.max(pad.l, obsX - 24)), 16);
}

function runForensics() {
  const groups = parseTradeCSV(document.getElementById("input-trades-csv").value);
  if (!groups.length) return;
  const rets = groups.map((g) => g[0]);
  const fullCurve = navCurve(rets);
  const fullRet = fullCurve[fullCurve.length - 1] - 100;

  let peak = 100.0;
  let mdd = 0.0;
  for (const v of fullCurve) {
    if (v > peak) peak = v;
    const dd = ((peak - v) / peak) * 100;
    if (dd > mdd) mdd = dd;
  }

  const n = rets.length;
  const mean = rets.reduce((a, b) => a + b, 0) / n;
  const varVal = n >= 2 ? rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0;
  const std = Math.sqrt(varVal);
  const tStat = std > 0 && n >= 2 ? mean / (std / Math.sqrt(n)) : 0;
  const pVal = erfcApprox(Math.abs(tStat) / Math.SQRT2);

  let max1 = 0;
  for (let i = 1; i < rets.length; i += 1) {
    if (rets[i] > rets[max1]) max1 = i;
  }
  const ex1Rets = rets.filter((_, i) => i !== max1);
  let max2 = 0;
  for (let i = 1; i < ex1Rets.length; i += 1) {
    if (ex1Rets[i] > ex1Rets[max2]) max2 = i;
  }
  const ex2Rets = ex1Rets.filter((_, i) => i !== max2);

  const ex1Curve = navCurve(ex1Rets);
  const ex2Curve = navCurve(ex2Rets);
  const ex1Ret = ex1Curve[ex1Curve.length - 1] - 100;
  const ex2Ret = ex2Curve[ex2Curve.length - 1] - 100;

  const trials = parseInt(document.getElementById("input-mc-trials").value, 10) || 2000;
  const rng = mulberry32(42);
  const outcomes = [];
  for (let t = 0; t < trials; t += 1) {
    let nav = 1.0;
    for (const g of groups) {
      const pick = g[Math.floor(rng() * g.length)];
      nav *= 1 + pick / 100;
    }
    outcomes.push((nav - 1) * 100);
  }
  const posRate = (outcomes.filter((x) => x > 0).length / trials) * 100;

  document.getElementById("k-full-ret").textContent = `${fullRet >= 0 ? "+" : ""}${fullRet.toFixed(1)}%`;
  document.getElementById("k-mdd").textContent = `${mdd.toFixed(1)}%`;
  document.getElementById("k-tstat").textContent = `${tStat >= 0 ? "+" : ""}${tStat.toFixed(2)} (${pVal.toFixed(3)})`;
  document.getElementById("k-ex1").textContent = `${ex1Ret >= 0 ? "+" : ""}${ex1Ret.toFixed(1)}%`;
  document.getElementById("k-ex2").textContent = `${ex2Ret >= 0 ? "+" : ""}${ex2Ret.toFixed(1)}%`;
  document.getElementById("k-mc").textContent = `${posRate.toFixed(1)}%`;

  const vBox = document.getElementById("for-verdict-box");
  if (fullRet <= 0 || ex1Ret <= 0) {
    vBox.className = "alert-banner danger";
    vBox.textContent = ex1Ret <= 0 && fullRet > 0
      ? "FRAGILE: Headline profit collapses below 0% once the single top trade is removed!"
      : "FAIL: Full-sample return is negative.";
  } else if (tStat < 1.65 || ex2Ret <= 0) {
    vBox.className = "alert-banner warning";
    vBox.textContent = "CAUTION: Positive Ex-Top-1, but weak statistical significance or Ex-Top-2 sensitivity.";
  } else {
    vBox.className = "alert-banner success";
    vBox.textContent = "PASS: Survives Ex-Top-1, Ex-Top-2, and t-stat significance checks.";
  }

  drawEquityChart(fullCurve, ex1Curve, ex2Curve);
  drawHistogram(outcomes, fullRet);
}

function runClockAudit() {
  const lines = document.getElementById("input-clock-events").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const events = [];
  for (const ln of lines) {
    const parts = ln.split(",").map((s) => s.trim());
    if (parts.length < 4) continue;
    events.push({
      date: parts[0],
      time: parts[1].length === 5 ? `${parts[1]}:00` : parts[1],
      side: parts[2].toUpperCase(),
      symbol: parts[3],
      qty: parseInt(parts[4] || "100", 10) || 100,
      sealedLd: ["1", "true", "yes"].includes((parts[5] || "0").toLowerCase()),
    });
  }

  const byDay = new Map();
  events.forEach((ev) => {
    if (!byDay.has(ev.date)) byDay.set(ev.date, []);
    byDay.get(ev.date).push(ev);
  });

  const violations = [];
  const overnight = new Map();
  let boughtToday = new Map();

  for (const day of Array.from(byDay.keys()).sort()) {
    for (const [sym, q] of boughtToday.entries()) {
      overnight.set(sym, (overnight.get(sym) || 0) + q);
    }
    boughtToday = new Map();
    const dayEvs = byDay.get(day).sort((a, b) => a.time.localeCompare(b.time));
    const hasOpenSell = dayEvs.some((e) => e.side === "SELL" && e.time <= "09:29:59");
    const lateSells = dayEvs.filter((e) => e.side === "SELL" && e.time >= "14:50:00");
    const morningBuys = dayEvs.filter((e) => e.side === "BUY" && e.time < "11:30:00");
    if (!hasOpenSell && lateSells.length && morningBuys.length) {
      violations.push(`[CASH_TIME_TRAVEL] ${day}: morning BUY (${morningBuys[0].time}) vs same-day late SELL (${lateSells[0].time}).`);
    }
    for (const ev of dayEvs) {
      if (ev.side === "SELL") {
        if (ev.sealedLd) violations.push(`[LIMIT_DOWN_FILL_ILLUSION] ${day} ${ev.symbol}: cannot sell when limit-down is sealed.`);
        const avail = overnight.get(ev.symbol) || 0;
        if (ev.qty > avail) {
          violations.push(`[T1_VIOLATION] ${day} ${ev.symbol}: attempted SELL qty=${ev.qty} with overnight=${avail}.`);
        } else {
          overnight.set(ev.symbol, avail - ev.qty);
        }
      } else if (ev.side === "BUY") {
        boughtToday.set(ev.symbol, (boughtToday.get(ev.symbol) || 0) + ev.qty);
      }
    }
  }

  const box = document.getElementById("clk-status-box");
  const list = document.getElementById("clk-violations-list");
  list.innerHTML = "";
  if (violations.length === 0) {
    box.className = "alert-banner success";
    box.textContent = "PASS: Zero T+1, limit-down, or cash time-travel violations.";
  } else {
    box.className = "alert-banner danger";
    box.textContent = `FAIL: Found ${violations.length} physical execution violation(s).`;
    violations.forEach((v) => {
      const li = document.createElement("li");
      li.textContent = v;
      list.appendChild(li);
    });
  }
}

function applyLang(lang) {
  currentLang = lang;
  const t = I18N[lang];
  document.getElementById("ui-subtitle").textContent = t.subtitle;
  document.getElementById("tab-btn-limits").textContent = t.tab1;
  document.getElementById("tab-btn-forensics").textContent = t.tab2;
  document.getElementById("tab-btn-clock").textContent = t.tab3;
  document.getElementById("ui-lim-heading").textContent = t.limHeading;
  document.getElementById("ui-lim-desc").textContent = t.limDesc;
  document.getElementById("ui-lbl-preclose").textContent = t.lblPre;
  document.getElementById("ui-lbl-board").textContent = t.lblBoard;
  document.getElementById("ui-lbl-refpx").textContent = t.lblRef;
  document.getElementById("ui-lbl-exact-up").textContent = t.exactUp;
  document.getElementById("ui-lbl-exact-down").textContent = t.exactDown;
  document.getElementById("ui-lbl-buy-cage").textContent = t.buyCage;
  document.getElementById("ui-lbl-sell-cage").textContent = t.sellCage;
  document.getElementById("ui-trap-heading").textContent = t.trapHeading;
  document.getElementById("ui-trap-desc").textContent = t.trapDesc;
  document.getElementById("btn-scan-traps").textContent = t.scanBtn;
  document.getElementById("ui-for-heading").textContent = t.forHeading;
  document.getElementById("btn-run-forensics").textContent = t.runForBtn;
  document.getElementById("ui-clk-heading").textContent = t.clkHeading;
  document.getElementById("ui-clk-desc").textContent = t.clkDesc;
  document.getElementById("btn-run-clock").textContent = t.runClkBtn;
  updateLimitLab();
}

document.addEventListener("DOMContentLoaded", () => {
  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // Language toggle
  document.getElementById("lang-toggle").addEventListener("click", () => {
    applyLang(currentLang === "en" ? "zh" : "en");
  });

  // Tab 1 bindings
  ["input-preclose", "input-board", "input-refpx"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateLimitLab);
  });
  document.getElementById("btn-scan-traps").addEventListener("click", scanFloatTraps);

  // Tab 2 bindings
  const setForensicPreset = (btnId, key) => {
    document.querySelectorAll("#panel-forensics .btn-chip").forEach((b) => b.classList.remove("active"));
    document.getElementById(btnId).classList.add("active");
    document.getElementById("input-trades-csv").value = PRESETS[key];
    runForensics();
  };
  document.getElementById("preset-healthy").addEventListener("click", () => setForensicPreset("preset-healthy", "healthy"));
  document.getElementById("preset-outlier").addEventListener("click", () => setForensicPreset("preset-outlier", "outlier"));
  document.getElementById("preset-volatile").addEventListener("click", () => setForensicPreset("preset-volatile", "volatile"));
  document.getElementById("input-mc-trials").addEventListener("input", (e) => {
    document.getElementById("lbl-mc-val").textContent = e.target.value;
  });
  document.getElementById("btn-run-forensics").addEventListener("click", runForensics);

  // Tab 3 bindings
  const setClockPreset = (btnId, key) => {
    document.querySelectorAll("#panel-clock .btn-chip").forEach((b) => b.classList.remove("active"));
    document.getElementById(btnId).classList.add("active");
    document.getElementById("input-clock-events").value = CLOCK_PRESETS[key];
    runClockAudit();
  };
  document.getElementById("clk-preset-valid").addEventListener("click", () => setClockPreset("clk-preset-valid", "valid"));
  document.getElementById("clk-preset-leak").addEventListener("click", () => setClockPreset("clk-preset-leak", "leak"));
  document.getElementById("clk-preset-t1").addEventListener("click", () => setClockPreset("clk-preset-t1", "t1"));
  document.getElementById("btn-run-clock").addEventListener("click", runClockAudit);

  // Initial render
  document.getElementById("input-trades-csv").value = PRESETS.healthy;
  document.getElementById("input-clock-events").value = CLOCK_PRESETS.valid;
  updateLimitLab();
  scanFloatTraps();
  runForensics();
  runClockAudit();
});
