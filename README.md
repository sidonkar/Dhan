# ChartScript — HH HL 3-Push Retracement Setup

Dhan Chartscript that detects and tracks **Higher High / Higher Low 3-Push Retracement** setups on any instrument and timeframe.

## What it detects

A 3-push base structure:

```
Base(L) → HH1 → HL1 → HH2 → HL2 → HH3 → HL3 (lowest low after HH3)
```

Conditions for a valid setup:

- `HH3 > HH2 > HH1` (rising higher highs)
- `HL2 > HL1 > Base` (rising higher lows)
- `HL2 < HH1` (second HL dips below the first HH)
- `HL3 > Base` (retracement stays above base)

## What it does

1. **Detects HH3** — draws the HH curve (HH1→HH2→HH3), HL curve start (HL1→HL2), retracement zone `[Base, HH3]`, and swing labels.
2. **Hunts HL3** live — tracks the lowest low after HH3 that stays above Base (tentative dotted line + label while hunting).
3. **Resolves the setup:**
   - **High above HH3** → "FAST UPMOVE", locks HL3, sets target `Target = HL3 + (HH3 − Base)`, tracks until target reached or low falls below HL3.
   - **Low below Base** → "FAILED".

## Inputs

| Group | Input | Default | Description |
|---|---|---|---|
| Swing Detection | Pivot Lookback (bars) | 6 | Bars to each side used to confirm a swing high / low |
| Swing Detection | Fib Tolerance (% of range) | 0.02 | Max distance from a Fib level, as % of the Base→HH3 range (shown only on match) |
| Display | Show Higher High Curve (1-2-3) | true | Draws the solid green HH curve |
| Display | Show Higher Low Curve (1-2-3) | true | Draws the solid blue HL curve |
| Display | Show Retracement Zone [Base, HH3] | true | Draws the orange zone box |
| Display | Show Swing Labels | true | Draws Base / HH1 / HL1 / HH2 / HL2 / HH3 / HL3 labels |
| Display | Show Result Labels | true | Draws result labels (Fast Upmove / Failed / Target) |
| Display | Label Size | Small | Tiny / Small / Normal / Large |
| Colors | HH Curve / HL Curve / Base / Retracement Zone / Upmove Signal / Failed Signal / Target Line | — | Custom colors |
| Alerts | Alert: 3-Push Setup Complete (HH3) | true | Fires when HH3 forms |
| Alerts | Alert: Fast Upmove Confirmed | true | Fires when high breaks above HH3 |
| Alerts | Alert: Setup Failed | true | Fires when low falls below Base |
| Alerts | Alert: Target Reached / Failed | true | Fires when target is reached or fails |

## Plots (active/latest setup only)

- **HH3** — HH3 price line while the setup is active
- **Base** — Base price line while the setup is active
- **Target** — target price line once upmove is confirmed

## Alerts

Four alert conditions are exposed via the indicator's alert settings:

- 3-Push Setup Complete (HH3)
- Fast Upmove Confirmed
- Setup Failed
- Target Reached / Failed

## Installation

1. Open Dhan charts →  Indicator.
2. Paste the contents of `HH_HL_3Push_Setup.js` into the editor of new my scripts.
3. Click **Add to Chart**.
4. Configure inputs and alerts from the indicator settings.

## Notes

- Works on any instrument / timeframe.
- Plots EVERY setup (historical + live) and never deletes previous drawings.
- Each setup is drawn once when HH3 forms; HL3 is tracked live, then resolved.
- Drawings persist on the chart; only internal state resets after a setup resolves.

---

# JNSAR ChartScript — JNSAR-DP-VF

Dhan Chartscript that plots the **JNSAR** indicator (a 5-period EMA average of High/Low/Close across 5 bars), a **Volatility Factor (VF)** table with Fibonacci-based buy/sell targets, and **previous-period pivot** levels with session lines.

## What it does

### JNSAR Indicator
- Computes `JNSAR` as the average of 15 EMA-5 values (High, Low, Close across the current and 4 prior bars).
- Plots JNSAR line, High EMA-5, Low EMA-5, and Close EMA-5, all offset by 1 bar.
- Draws a shaded **JNSAR Zone** between the High and Low EMA-5 lines:
  - Bright green when price is above both and strength is increasing
  - Dim green when price is above both and strength is decreasing
  - Dim red when price is below both and strength is decreasing
  - Bright red when price is below both and strength is increasing
  - Black/neutral otherwise
- JNSAR plots only on supported timeframes (Daily/Weekly/Monthly, 1/3/5/15/30/60/180/240 min).

### VF (Volatility Factor) Table
- Uses 10 daily log-returns to compute historical volatility and a price range.
- Determines a base price from the day's open vs. prior close.
- Generates Fibonacci-scaled buy targets (above base) and sell targets (below base):
  - **Buy Above / Sell Below**: 0.236 × range
  - **Buy Confirm / Sell Confirm**: 0.382 × range
  - **T1–T3**: 0.5 / 0.618 / 0.786 × range
  - **T4–T6**: 0.888 / 1.236 / 1.618 × range
- Displays a color-coded VF table (bottom right) when `Show VF and Pivot Tables` is enabled.
- VF table displays only on supported timeframes.

### Pivot Table & Session Lines
- Computes previous daily (intraday) or weekly (daily+) pivot levels:
  - Pivot, R1, R2, S1, S2, BC (body center), TC (top center), and range.
- Displays a pivot table (top right) when tables are enabled.
- Draws dotted pivot lines across today's session (14:30–14:40).
- Draws solid VF lines across tomorrow's session (09:15–09:15:01).

## Inputs

| Input | Default | Description |
|---|---|---|
| Show VF and Pivot Tables | false | Toggles the VF table, pivot table, and session lines on/off |
| VF Decimal Scale | 2 | Decimal precision for VF values (0–3) |
| VF Text Size | Normal | Normal / Small text size for tables and labels |

## Plots

- **JNSAR** — yellow JNSAR line (offset +1)
- **High EMA-5** — green-tinted EMA-5 of high (offset +1)
- **Low EMA-5** — red-tinted EMA-5 of low (offset +1)
- **Close EMA-5** — blue EMA-5 of close (offset +1)
- **JNSAR Zone** — shaded fill between High EMA-5 and Low EMA-5

## Installation

1. Open Dhan charts → Indicator.
2. Paste the contents of `JNSARchartScript.js` into the editor of a new script.
3. Click **Add to Chart**.
4. Enable "Show VF and Pivot Tables" in settings to see the tables and session lines.

## Notes

- Multi-timeframe data uses `request.security()` for daily close values (confirmed on Dhan).
- VF table and session lines appear only on the last bar.
- Works on any instrument; timeframe filtering applies to JNSAR plots and VF display.

## License

MIT