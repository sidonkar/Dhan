//@chartscript 1
// HH / HL 3-Push Retracement Setup
// Detects: Base(L) -> HH1 -> HL1 -> HH2 -> HL2 -> HH3 -> HL3 (lowest low after HH3)
// Conditions: HH3>HH2>HH1, HL3 > Base, HL3 near Fib of Base->HH3
// Plots EVERY setup (historical + live) and never deletes previous drawings.
// Each setup is drawn once when HH3 forms, HL3 tracked live, then resolved:
//   - high above HH3 -> "FAST UPMOVE", then track TARGET = HL3 + (HH3 - Base)
//     until target reached OR low falls below HL3 -> "TARGET FAILED"
//   - low below Base -> "FAILED"
// Works on any instrument / timeframe.

indicator("HH HL 3-Push Retracement Setup", overlay=true,
    max_labels_count=600, max_lines_count=400, max_boxes_count=300)

// ================= Inputs =================
grpDet   = "Swing Detection"
grpDsp   = "Display"
grpAler  = "Alerts"
grpCol   = "Colors"

swingLen   = input.int(6, "Pivot Lookback (bars)", minval=2, group=grpDet,
    tooltip="Bars to each side used to confirm a swing high / low")

fibTol   = input.float(0.02, "Fib Tolerance (% of range)", minval=0.0, step=0.01, group=grpDet,
    tooltip="Max distance from a Fib level, as % of the Base->HH3 range (shown only on match)")

showHHLine = input.bool(true, "Show Higher High Curve (1-2-3)", group=grpDsp)
showHLLine = input.bool(true, "Show Higher Low Curve (1-2-3)", group=grpDsp)
showZone   = input.bool(true, "Show Retracement Zone [Base, HH3]", group=grpDsp)
showLbl    = input.bool(true, "Show Swing Labels", group=grpDsp)
showResLbl = input.bool(true, "Show Result Labels (Fast Upmove / Failed)", group=grpDsp)
lblSizeS   = input.string("Small", "Label Size", options=["Tiny","Small","Normal","Large"], group=grpDsp)

colHH = input.color(color.new(color.green, 0), "HH Curve", group=grpCol)
colHL = input.color(color.new(color.blue, 0), "HL Curve", group=grpCol)
colbase = input.color(color.new(color.gray, 0), "Base", group=grpCol)
colZone = input.color(color.new(color.orange, 85), "Retracement Zone", group=grpCol)
colSig = input.color(color.new(color.lime, 0), "Upmove Signal", group=grpCol)
colFail = input.color(color.new(color.red, 0), "Failed Signal", group=grpCol)
colTgt = input.color(color.new(color.purple, 0), "Target Line", group=grpCol)

alSetup = input.bool(true, "Alert: 3-Push Setup Complete (HH3)", group=grpAler)
alUp    = input.bool(true, "Alert: Fast Upmove Confirmed", group=grpAler)
alFail  = input.bool(true, "Alert: Setup Failed", group=grpAler)
alTgt   = input.bool(true, "Alert: Target Reached / Failed", group=grpAler)

// ================= Size enum =================
lblSz = lblSizeS == "Tiny"   ? size.tiny :
        lblSizeS == "Small"  ? size.small :
        lblSizeS == "Large"  ? size.large : size.normal

// ================= Swing history (last 7 swings), newest first =================
var float p1 = na
var int i1 = na
var int t1 = na
var float p2 = na
var int i2 = na
var int t2 = na
var float p3 = na
var int i3 = na
var int t3 = na
var float p4 = na
var int i4 = na
var int t4 = na
var float p5 = na
var int i5 = na
var int t5 = na
var float p6 = na
var int i6 = na
var int t6 = na
var float p7 = na
var int i7 = na
var int t7 = na   // oldest

// ================= Active setup levels + state =================
var float basePx = na
var int baseId = na
var float hh1 = na
var float hh2 = na
var float hh3 = na
var float hl1 = na
var float hl2 = na
var float hl3 = na
var int   hh1Id = na
var int hh2Id = na
var int hh3Id = na
var int   hl1Id = na
var int hl2Id = na
var int hl3Id = na
var int   stage = 0        // 0 idle, 5 HH3 formed hunting HL3, 9 upmove confirmed tracking target, 10 failed, 11 target reached, 12 target failed
var float hl3Candidate = na
var int   hl3CandidateId = na
var float targetPx = na
var label tgtLbl = na
var line tgtTentLine = na
var label tgtTentLbl = na

// ================= Capture new confirmed swing =================
newSwing = false
swPx = na
swIdx = na
swTp = 0
ph = ta.pivothigh(high, swingLen, swingLen)
pl = ta.pivotlow(low, swingLen, swingLen)

if not na(ph)
    newSwing := true
    swPx := ph
    swIdx := bar_index - swingLen
    swTp := 1
else if not na(pl)
    newSwing := true
    swPx := pl
    swIdx := bar_index - swingLen
    swTp := -1

if newSwing
    p7 := p6
    i7 := i6
    t7 := t6
    p6 := p5
    i6 := i5
    t6 := t5
    p5 := p4
    i5 := i4
    t5 := t4
    p4 := p3
    i4 := i3
    t4 := t3
    p3 := p2
    i3 := i2
    t3 := t2
    p2 := p1
    i2 := i1
    t2 := t1
    p1 := swPx
    i1 := swIdx
    t1 := swTp

// ================= HH3 detected -> start hunting HL3 =================
// p1=HH3(H), p2=HL2(L), p3=HH2(H), p4=HL1(L), p5=HH1(H), p6=Base(L), p7=prior H
if newSwing and not na(p7) and stage == 0
    isAlt = t1 == 1 and t2 == -1 and t3 == 1 and t4 == -1 and t5 == 1 and t6 == -1
    hhUp  = p1 > p3 and p3 > p5                // HH3 > HH2 > HH1
    hlUp  = p2 > p4 and p4 > p6                // HL2 > HL1 > Base
    hl2BelowHh1 = p2 < p5                      // HL2 < HH1 (2nd HL below 1st HH)

    if isAlt and hhUp and hlUp and hl2BelowHh1
        basePx := p6
        baseId := i6
        hh1 := p5
        hh1Id := i5
        hh2 := p3
        hh2Id := i3
        hh3 := p1
        hh3Id := i1
        hl1 := p4
        hl1Id := i4
        hl2 := p2
        hl2Id := i2
        hl3Candidate := na
        hl3CandidateId := na
        targetPx := na
        stage := 5

        // --- draw persisting HH curve (1-2-3) immediately at HH3 ---
        if showHHLine
            line.new(hh1Id, hh1, hh2Id, hh2, xloc=xloc.bar_index, color=colHH, width=2, style=line.style_solid)
            line.new(hh2Id, hh2, hh3Id, hh3, xloc=xloc.bar_index, color=colHH, width=2, style=line.style_solid)
        // --- draw persisting HL curve (1-2 only, HL3 added later) ---
        if showHLLine
            line.new(hl1Id, hl1, hl2Id, hl2, xloc=xloc.bar_index, color=colHL, width=2, style=line.style_solid)
        // --- draw persisting retracement zone [Base, HH3] (fixed box) ---
        if showZone
            box.new(left=baseId, top=hh3, right=hh3Id, bottom=basePx,
                xloc=xloc.bar_index, bgcolor=colZone, border_color=color.new(colZone, 100))
        // --- draw persisting swing labels (HL3 label added later) ---
        if showLbl
            label.new(baseId, basePx, text="Base", style=label.style_label_up, size=lblSz, xloc=xloc.bar_index,
                color=color.new(color.gray, 30), textcolor=color.white)
            label.new(hh1Id, hh1, text="HH 1", style=label.style_label_down, size=lblSz, xloc=xloc.bar_index,
                color=colHH, textcolor=color.white)
            label.new(hl1Id, hl1, text="HL 1", style=label.style_label_up, size=lblSz, xloc=xloc.bar_index,
                color=colHL, textcolor=color.white)
            label.new(hh2Id, hh2, text="HH 2", style=label.style_label_down, size=lblSz, xloc=xloc.bar_index,
                color=colHH, textcolor=color.white)
            label.new(hl2Id, hl2, text="HL 2", style=label.style_label_up, size=lblSz, xloc=xloc.bar_index,
                color=colHL, textcolor=color.white)
            label.new(hh3Id, hh3, text="HH 3", style=label.style_label_down, size=lblSz, xloc=xloc.bar_index,
                color=colHH, textcolor=color.white)

        if alSetup
            alert(syminfo.ticker + " " + timeframe.period + " : 3-Push Setup HH3 formed @" + str.tostring(hh3, "#.##"), alert.freq_once_per_bar_close)

// ================= Stage 5: Hunt HL3 -> track lowest low after HH3 that stays above Base =================
if stage == 5
    // track lowest low above base
    if not na(low) and low > basePx
        if na(hl3Candidate) or low < hl3Candidate
            hl3Candidate := low
            hl3CandidateId := bar_index

    // --- tentative HL3 line + label during hunting ---
    if not na(hl3Candidate) and showHLLine
        if na(tgtTentLine)
            tgtTentLine := line.new(hl2Id, hl2, hl3CandidateId, hl3Candidate, xloc=xloc.bar_index, color=color.new(colHL, 60), width=1, style=line.style_dotted)
            tgtTentLbl := label.new(hl3CandidateId, hl3Candidate, text="3 HL (tentative)", style=label.style_label_up, size=lblSz, xloc=xloc.bar_index, color=color.new(colHL, 60), textcolor=color.white)
        else
            line.set_xy2(tgtTentLine, hl3CandidateId, hl3Candidate)
            label.set_xy(tgtTentLbl, hl3CandidateId, hl3Candidate)
            label.set_text(tgtTentLbl, "3 HL (tentative)")

    // Resolution: high above HH3 -> fast upmove -> lock HL3, set target
    if not na(hh3) and high > hh3
        if not na(hl3Candidate)
            range3 = hh3 - basePx
            f236 = hh3 - 0.236 * range3
            f382 = hh3 - 0.382 * range3
            f500 = hh3 - 0.500 * range3
            f618 = hh3 - 0.618 * range3
            f786 = hh3 - 0.786 * range3
            near236 = not na(range3) and range3 > 0 and abs(hl3Candidate - f236) <= fibTol * range3
            near382 = not na(range3) and range3 > 0 and abs(hl3Candidate - f382) <= fibTol * range3
            near500 = not na(range3) and range3 > 0 and abs(hl3Candidate - f500) <= fibTol * range3
            near618 = not na(range3) and range3 > 0 and abs(hl3Candidate - f618) <= fibTol * range3
            near786 = not na(range3) and range3 > 0 and abs(hl3Candidate - f786) <= fibTol * range3
            fibMatch = near236 ? 0.236 : near382 ? 0.382 : near500 ? 0.500 : near618 ? 0.618 : near786 ? 0.786 : na

            hl3 := hl3Candidate
            hl3Id := hl3CandidateId
            targetPx := hl3 + range3
            if not na(tgtTentLine)
                line.delete(tgtTentLine)
                tgtTentLine := na
            if not na(tgtTentLbl)
                label.delete(tgtTentLbl)
                tgtTentLbl := na
            stage := 9

            // --- add HL3 line and label to existing HL curve ---
            if showHLLine
                line.new(hl2Id, hl2, hl3Id, hl3, xloc=xloc.bar_index, color=colHL, width=2, style=line.style_solid)
            if showLbl
                fibTxt = na(fibMatch) ? "" : " (" + str.tostring(fibMatch, "#.###") + ")"
                label.new(hl3Id, hl3, text="HL 3" + fibTxt, style=label.style_label_up, size=lblSz, xloc=xloc.bar_index,
                    color=colHL, textcolor=color.white)

            if showResLbl
                tgtLbl := label.new(bar_index, high, "🎯 " + str.tostring(targetPx, "#.##"), style=label.style_label_up, size=size.normal,
                    xloc=xloc.bar_index, color=colSig, textcolor=color.black)
            if alUp
                alert(syminfo.ticker + " " + timeframe.period + " : Fast Upmove Confirmed — high above HH3 @" + str.tostring(hh3, "#.##"), alert.freq_once_per_bar_close)
            if alTgt
                alert(syminfo.ticker + " " + timeframe.period + " : Target set @" + str.tostring(targetPx, "#.##"), alert.freq_once_per_bar_close)

// ================= Stage 9: Track target — reached if high >= targetPx, failed if low < hl3 =================
if stage == 9
    // target reached
    if not na(targetPx) and high >= targetPx
        stage := 11
        if showResLbl
            label.set_text(tgtLbl, "🎯 " + str.tostring(targetPx, "#.##") + " ✔")
            label.set_color(tgtLbl, colSig)
            label.set_textcolor(tgtLbl, color.black)
        if alTgt
            alert(syminfo.ticker + " " + timeframe.period + " : Target Reached @" + str.tostring(targetPx, "#.##"), alert.freq_once_per_bar_close)
    // target failed: low below HL3 before target reached
    else if not na(hl3) and low < hl3
        stage := 12
        if showResLbl
            label.set_text(tgtLbl, "🎯 " + str.tostring(targetPx, "#.##") + " ❌")
            label.set_color(tgtLbl, color.gray)
            label.set_textcolor(tgtLbl, color.white)
        if alTgt
            alert(syminfo.ticker + " " + timeframe.period + " : Target Failed — low below HL3 @" + str.tostring(hl3, "#.##"), alert.freq_once_per_bar_close)

// ================= Resets =================
// Stage 10: low below base before fast upmove
if stage == 10
    stage := 0
    basePx := na
    baseId := na
    hh1 := na
    hh2 := na
    hh3 := na
    hl1 := na
    hl2 := na
    hl3 := na
    targetPx := na
    tgtLbl := na
    hh1Id := na
    hh2Id := na
    hh3Id := na
    hl1Id := na
    hl2Id := na
    hl3Id := na
    hl3Candidate := na
    hl3CandidateId := na

// Stage 11: target reached
if stage == 11
    stage := 0
    basePx := na
    baseId := na
    hh1 := na
    hh2 := na
    hh3 := na
    hl1 := na
    hl2 := na
    hl3 := na
    targetPx := na
    tgtLbl := na
    hh1Id := na
    hh2Id := na
    hh3Id := na
    hl1Id := na
    hl2Id := na
    hl3Id := na
    hl3Candidate := na
    hl3CandidateId := na

// Stage 12: target failed
if stage == 12
    stage := 0
    basePx := na
    baseId := na
    hh1 := na
    hh2 := na
    hh3 := na
    hl1 := na
    hl2 := na
    hl3 := na
    targetPx := na
    tgtLbl := na
    hh1Id := na
    hh2Id := na
    hh3Id := na
    hl1Id := na
    hl2Id := na
    hl3Id := na
    hl3Candidate := na
    hl3CandidateId := na

// Stage 5 fail: low below base before fast upmove
if stage == 5 and not na(basePx) and low < basePx
    if showResLbl
        label.new(bar_index, low, text="❌", style=label.style_label_down, size=lblSz, xloc=xloc.bar_index,
            color=color.gray, textcolor=color.white)
    if not na(tgtTentLine)
        line.delete(tgtTentLine)
        tgtTentLine := na
    if not na(tgtTentLbl)
        label.delete(tgtTentLbl)
        tgtTentLbl := na
    stage := 10

// ================= Plots for the active/latest setup only (ends once resolved) =================
plot(stage == 5 or stage == 9 ? hh3 : na, "HH3", color=colHH, style=plot.style_line, linewidth=1)
plot(stage == 5 or stage == 9 ? basePx : na, "Base", color=colbase, style=plot.style_line, linewidth=1)
plot(stage == 9 ? targetPx : na, "Target", color=colTgt, style=plot.style_line, linewidth=2)
