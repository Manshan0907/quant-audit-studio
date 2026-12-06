# Quant Audit Studio

[![CI](https://github.com/manshan0907/quant-audit-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/manshan0907/quant-audit-studio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Live Interactive Demo (GitHub Pages):** `https://manshan0907.github.io/quant-audit-studio/`

A zero-dependency, pure client-side HTML5/Canvas interactive studio for **quantitative backtest forensics**, **exchange rounding precision**, and **physical T+1 settlement checks**. Nothing leaves your browser.

---

## Features

1. **Limit Price & IEEE-754 Trap Lab**
   - Compares exact integer-cent half-up rounding (`ROUND_HALF_UP`) against naive binary floating-point rounding (`Math.round`).
   - Computes continuous-auction 2% price-cage buy/sell boundaries bounded by exact limit prices.
   - Scans `1.00 - 30.00` prices in one click and loads any detected 1-cent trap directly into the inspector.
2. **Single-Slot Forensic & Monte Carlo Studio**
   - Built-in presets (*Healthy Edge*, *Single-Outlier Mirage*, *High-Beta Momentum*) plus custom CSV paste support (`date, ret_pct` or `date, symbol, ret_pct`).
   - Plots HiDPI Canvas equity curves (**Full vs. Ex-Top-1 vs. Ex-Top-2**) and a seeded Monte Carlo distribution histogram (`500 - 5000` trials).
   - Evaluates compound return, max drawdown, Student `t`-stat, and fragility verdicts automatically.
3. **T+1 & Physical Cash-Clock Simulator**
   - Audits event sequences (`BUY`/`SELL` timestamps) for T+1 settlement violations, same-day afternoon-to-morning cash leaks, and sealed limit-down fill illusions.
4. **Bilingual UI (`EN / 中文`)** with instant switching.

---

## Run Locally

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in any modern browser.

---

## 中文简介

`Quant Audit Studio` 是一个纯前端零后端、可直接部署在 GitHub Pages 的量化回测取证工作台（中英双语切换）：
- **涨跌停 1 分钱误差实验室**：直观对比精确四舍五入与常规二进制浮点舍入在 `*.x5` 价位上的 `0.01` 元差异，支持一键扫描与 2% 价格笼子测算。
- **离群单压测与蒙特卡洛画布**：内置「真 Alpha / 单笔离群幻觉 / 多候选高波动」三套预设，支持粘贴 CSV 实时绘制 **完整净值 vs. 剔除最大 1 至 2 笔净值曲线** 与 **随机选股蒙特卡洛分布图**。
- **T+1 与物理资金时钟模拟器**：交互验证「09:25 开盘卖出释放资金给 09:33 早盘」与「14:55 尾盘卖出穿越资助早盘」的真假差异。

## License

[MIT](LICENSE)
