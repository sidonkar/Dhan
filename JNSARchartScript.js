//@chartscript 1
indicator("JNSAR-DP-VF", overlay= true, max_labels_count= 100 )

// ============================================================
// JNSAR= 5-period EMA of High, Low and Close; 15-value average
// ============================================================
const emaH = ta.ema(high, 5)
const emaL = ta.ema(low, 5)
const emaC = ta.ema(close, 5)
const jnsarAvg = (
    emaH + emaL + emaC +
    ta.ema(high[1], 5) + ta.ema(low[1], 5) + ta.ema(close[1], 5) +
    ta.ema(high[2], 5) + ta.ema(low[2], 5) + ta.ema(close[2], 5) +
    ta.ema(high[3], 5) + ta.ema(low[3], 5) + ta.ema(close[3], 5) +
    ta.ema(high[4], 5) + ta.ema(low[4], 5) + ta.ema(close[4], 5)
) / 15

const showJnsar = timeframe.isdaily or timeframe.isweekly or timeframe.ismonthly or
    timeframe.period == "1" or timeframe.period == "3" or timeframe.period == "5" or
    timeframe.period == "15" or timeframe.period == "30" or timeframe.period == "60" or
    timeframe.period == "180" or timeframe.period == "240"

const jnsarPlot = plot(showJnsar ? jnsarAvg : na, "JNSAR", #FFEB3B, 1,  offset= 1 )
const highPlot = plot(showJnsar ? emaH : na, "High EMA-5", color.new(#4caf4f4d, 50), 1,  offset= 1 )
const lowPlot = plot(showJnsar ? emaL : na, "Low EMA-5", color.new(#e91e6233, 50), 1,  offset= 1 )
plot(showJnsar ? emaC : na, "Close EMA-5", color.blue, 1,  offset= 1 )

const diff = jnsarAvg - emaC
const colorStrength = diff < diff[1]
const zoneColor = close > emaH[1] and close > jnsarAvg[1]
    ? (colorStrength ? color.new(color.green, 80) : color.new(color.green, 20))
    : close < emaL[1] and close < jnsarAvg[1]
        ? (colorStrength ? color.new(color.red, 20) : color.new(color.red, 80))
        : color.new(color.black, 20)
fill(highPlot, lowPlot, zoneColor, "JNSAR Zone")

// ============================================================
// User settings
// ============================================================
const showTables = input.bool(false, "Show VF and Pivot Tables")
const roundPrecision = input.int(2, "VF Decimal Scale", options=[0,1,2,3])
const sizeOption = input.string(title="VF Text Size", options=["Normal", "Small"], defval="Normal")
const textSize = (sizeOption == "Small") ? size.small : size.normal

const showVF = timeframe.isdaily or timeframe.ismonthly or
    timeframe.period == "120" or timeframe.period == "60" or
    timeframe.period == "15" or timeframe.period == "30" or
    timeframe.period == "5" or timeframe.period == "3" or
    timeframe.period == "180" or timeframe.period == "240"

// ============================================================
// Multi-timeframe data
// Uses request.security(), confirmed by the user's Dhan test.
// Historical offsets are evaluated inside the requested timeframe.
// ============================================================
const dc = request.security(syminfo.tickerid, "D", close[1])
const dc1 = request.security(syminfo.tickerid, "D", close[2])
const dc2 = request.security(syminfo.tickerid, "D", close[3])
const dc3 = request.security(syminfo.tickerid, "D", close[4])
const dc4 = request.security(syminfo.tickerid, "D", close[5])
const dc5 = request.security(syminfo.tickerid, "D", close[6])
const dc6 = request.security(syminfo.tickerid, "D", close[7])
const dc7 = request.security(syminfo.tickerid, "D", close[8])
const dc8 = request.security(syminfo.tickerid, "D", close[9])
const dc9 = request.security(syminfo.tickerid, "D", close[10])
const dc10 = request.security(syminfo.tickerid, "D", close[11])
const dayOpen = request.security(syminfo.tickerid, "D", open)

// ============================================================
// VF volatility calculation - original ten log-return method
// ============================================================
const log0 = math.log(dc / dc1)
const log1 = math.log(dc1 / dc2)
const log2 = math.log(dc2 / dc3)
const log3 = math.log(dc3 / dc4)
const log4 = math.log(dc4 / dc5)
const log5 = math.log(dc5 / dc6)
const log6 = math.log(dc6 / dc7)
const log7 = math.log(dc7 / dc8)
const log8 = math.log(dc8 / dc9)
const log9 = math.log(dc9 / dc10)

const avgLog0 = (log0 + log1 + log2 + log3 + log4 + log5 + log6 + log7 + log8 + log9) / 10
const avgSq0 = (log0 * log0 + log1 * log1 + log2 * log2 + log3 * log3 + log4 * log4 +
    log5 * log5 + log6 * log6 + log7 * log7 + log8 * log8 + log9 * log9) / 10
const variance0 = math.max(avgSq0 - avgLog0 * avgLog0, 0)
const volatility0 = math.sqrt(variance0)
const range0 = math.round(dc * volatility0, roundPrecision)

const basePrice = math.abs(dayOpen - dc) > 0.382 * range0 ? dayOpen : dc

const rlog0 = math.log(basePrice / dc1)
const rlog1 = math.log(dc1 / dc2)
const rlog2 = math.log(dc2 / dc3)
const rlog3 = math.log(dc3 / dc4)
const rlog4 = math.log(dc4 / dc5)
const rlog5 = math.log(dc5 / dc6)
const rlog6 = math.log(dc6 / dc7)
const rlog7 = math.log(dc7 / dc8)
const rlog8 = math.log(dc8 / dc9)
const rlog9 = math.log(dc9 / dc10)

const avgRlog = (rlog0 + rlog1 + rlog2 + rlog3 + rlog4 + rlog5 + rlog6 + rlog7 + rlog8 + rlog9) / 10
const avgRlogSq = (rlog0 * rlog0 + rlog1 * rlog1 + rlog2 * rlog2 + rlog3 * rlog3 + rlog4 * rlog4 +
    rlog5 * rlog5 + rlog6 * rlog6 + rlog7 * rlog7 + rlog8 * rlog8 + rlog9 * rlog9) / 10
const variance = math.max(avgRlogSq - avgRlog * avgRlog, 0)
const volatility = math.sqrt(variance)
const range = math.round(basePrice * volatility, roundPrecision)

const buyAbove = math.round(basePrice + range * 0.236, roundPrecision)
const buyConfirm = math.round(basePrice + range * 0.382, roundPrecision)
const buyT1 = math.round(basePrice + range * 0.5, roundPrecision)
const buyT2 = math.round(basePrice + range * 0.618, roundPrecision)
const buyT3 = math.round(basePrice + range * 0.786, roundPrecision)
const buyT4 = math.round(basePrice + range * 0.888, roundPrecision)
const buyT5 = math.round(basePrice + range * 1.236, roundPrecision)
const buyT6 = math.round(basePrice + range * 1.618, roundPrecision)

const sellBelow = math.round(basePrice - range * 0.236, roundPrecision)
const sellConfirm = math.round(basePrice - range * 0.382, roundPrecision)
const sellT1 = math.round(basePrice - range * 0.5, roundPrecision)
const sellT2 = math.round(basePrice - range * 0.618, roundPrecision)
const sellT3 = math.round(basePrice - range * 0.786, roundPrecision)
const sellT4 = math.round(basePrice - range * 0.888, roundPrecision)
const sellT5 = math.round(basePrice - range * 1.236, roundPrecision)
const sellT6 = math.round(basePrice - range * 1.618, roundPrecision)

// ============================================================
// VF table - bottom right
// ============================================================
state vfTable  = table.new(position.bottom_right, 9, 3,
     bgcolor= color.yellow, border_color= color.white, border_width= 1, frame_color= color.white, frame_width= 1 )

const color_g = #E6FCE8
const color_r = #FCE6EA
const color_n = #BAB8B8
const color_rg = #EBE6EA
const color_wh = color.white
const txt_color_r = #F50A19
const txt_color_g = #039458

if (barstate.islast and showVF and showTables) 
    vfTable.cell(0, 0, "VF Table",  bgcolor= color.white, text_color= color.black, text_size= textSize )
    vfTable.cell(1, 0, "^/v",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    vfTable.cell(2, 0, "Conf",  bgcolor= color.green, text_color= color.white, text_size= textSize )
    vfTable.cell(3, 0, "T1",  bgcolor= color.white, text_color= color.black, text_size= textSize )
    vfTable.cell(4, 0, "T2",  bgcolor= color.gray, text_color= color.white, text_size= textSize )
    vfTable.cell(5, 0, "T3",  bgcolor= color.gray, text_color= color.white, text_size= textSize )
    vfTable.cell(6, 0, "T4",  bgcolor= color.green, text_color= color.white, text_size= textSize )
    vfTable.cell(7, 0, "T5",  bgcolor= color.green, text_color= color.white, text_size= textSize )
    vfTable.cell(8, 0, "T6",  bgcolor= color.green, text_color= color.white, text_size= textSize )

    vfTable.cell(0, 1, "For Buy Above",  bgcolor= color.green, text_color= color.white, text_size= textSize )
    vfTable.cell(1, 1, str.tostring(buyAbove),  bgcolor= color_g, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(2, 1, str.tostring(buyConfirm),  bgcolor= color_g, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(3, 1, str.tostring(buyT1),  bgcolor= color_wh, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(4, 1, str.tostring(buyT2),  bgcolor= color_n, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(5, 1, str.tostring(buyT3),  bgcolor= color_n, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(6, 1, str.tostring(buyT4),  bgcolor= color_g, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(7, 1, str.tostring(buyT5),  bgcolor= color_g, text_color= txt_color_r, text_size= textSize )
    vfTable.cell(8, 1, str.tostring(buyT6),  bgcolor= color_g, text_color= txt_color_r, text_size= textSize )

    vfTable.cell(0, 2, "For Sell Below",  bgcolor= color.orange, text_color= color.white, text_size= textSize )
    vfTable.cell(1, 2, str.tostring(sellBelow),  bgcolor= color_r, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(2, 2, str.tostring(sellConfirm),  bgcolor= color_r, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(3, 2, str.tostring(sellT1),  bgcolor= color_wh, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(4, 2, str.tostring(sellT2),  bgcolor= color_rg, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(5, 2, str.tostring(sellT3),  bgcolor= color_rg, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(6, 2, str.tostring(sellT4),  bgcolor= color_r, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(7, 2, str.tostring(sellT5),  bgcolor= color_r, text_color= txt_color_g, text_size= textSize )
    vfTable.cell(8, 2, str.tostring(sellT6),  bgcolor= color_r, text_color= txt_color_g, text_size= textSize )


// ============================================================
// Previous day/week pivot calculations
// Intraday charts use previous completed daily candle.
// Daily and higher charts use previous completed weekly candle.
// ============================================================
const pivotTf = timeframe.isintraday ? "D" : "W"
const prevHigh = request.security(syminfo.tickerid, pivotTf, high[1])
const prevLow = request.security(syminfo.tickerid, pivotTf, low[1])
const prevClose = request.security(syminfo.tickerid, pivotTf, close[1])

const pivot = (prevHigh + prevLow + prevClose) / 3
const bc = (prevHigh + prevLow) / 2
const tc = (pivot - bc) + pivot
const r1 = 2 * pivot - prevLow
const r2 = pivot + (prevHigh - prevLow)
const s1 = 2 * pivot - prevHigh
const s2 = pivot - (prevHigh - prevLow)

// ============================================================
// Pivot table - top right
// ============================================================
state pivotTable = table.new(position.top_right, 8, 2,
     bgcolor= color.yellow, border_color= color.white, border_width= 1, frame_color= color.white, frame_width= 1 )

if (barstate.islast and showTables) 
    pivotTable.cell(0, 0, "S2",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(1, 0, "S1",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(2, 0, "Pivot",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(3, 0, "R1",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(4, 0, "R2",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(5, 0, "BC",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(6, 0, "TC",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(7, 0, "Range",  bgcolor= color.yellow, text_color= color.black, text_size= textSize )

    pivotTable.cell(0, 1, str.tostring(math.round(s2, roundPrecision)),  bgcolor= color.green, text_color= color.white, text_size= textSize )
    pivotTable.cell(1, 1, str.tostring(math.round(s1, roundPrecision)),  bgcolor= color.green, text_color= color.white, text_size= textSize )
    pivotTable.cell(2, 1, str.tostring(math.round(pivot, roundPrecision)),  bgcolor= color.yellow, text_color= color.black, text_size= textSize )
    pivotTable.cell(3, 1, str.tostring(math.round(r1, roundPrecision)),  bgcolor= color.orange, text_color= color.white, text_size= textSize )
    pivotTable.cell(4, 1, str.tostring(math.round(r2, roundPrecision)),  bgcolor= color.orange, text_color= color.white, text_size= textSize )
    pivotTable.cell(5, 1, str.tostring(math.round(bc, roundPrecision)),  bgcolor= color.green, text_color= color.white, text_size= textSize )
    pivotTable.cell(6, 1, str.tostring(math.round(tc, roundPrecision)),  bgcolor= color.green, text_color= color.white, text_size= textSize )
    pivotTable.cell(7, 1, str.tostring(math.round(tc - bc, roundPrecision + 1)),  bgcolor= color.orange, text_color= color.white, text_size= textSize )


// ============================================================
// Tomorrow's session time calculation
// VF lines: tomorrow 09:15 to 09:15:01
// Pivot lines: today 14:30 to 14:40
// ============================================================
y = year(timenow)
m = month(timenow)
d = dayofmonth(timenow)

tom_start = timestamp(y, m, d + 1, 9, 15)
tom_end = tom_start + 1000

tom_start1 = timestamp(y, m, d, 14, 30)
tom_end1 = timestamp(y, m, d, 14, 40)

// ============================================================
// Pivot line + label drawer (dotted lines, today's session 14:30-14:40)
// ============================================================
plot_pivot(labelText, value, lineColor) =>
    var lins2 = line.new(na, na, na, na, xloc = xloc.bar_time, style = line.style_dotted, color = lineColor)
    //line.set_xy1(lins2, tom_start1, value)
    //line.set_xy2(lins2, tom_end1, value)
    var lbl = label.new(na, na, labelText, color = color(na), style = label.style_label_left, size = textSize, xloc = xloc.bar_time, textcolor = lineColor)
    label.set_xy(lbl, tom_end1, value)
    label.set_text(lbl, labelText)

// ============================================================
// VF line + label drawer (solid lines, tomorrow's session 09:15-09:15:01)
// ============================================================
plot_Vft(labelText, value, lineColor) =>
    var lblvf = label.new(na, na, labelText, color = color(na), style = label.style_label_left, size = textSize, xloc = xloc.bar_time, textcolor = lineColor)
    var linvf = line.new(na, na, na, na, xloc = xloc.bar_time, style = line.style_solid, color = lineColor)
    //line.set_xy1(linvf, tom_start, value)
    //line.set_xy2(linvf, tom_end, value)
    label.set_xy(lblvf, tom_start, value)
    label.set_text(lblvf, labelText)

// ============================================================
// Draw pivot lines across today's session (14:30-14:40)
// ============================================================
plot_pivot("_____ "+"S2 " + str.tostring(math.round(s2, roundPrecision)), s2, color.new(#4CAF4F, 33))
plot_pivot("_____ "+"S1 " + str.tostring(math.round(s1, roundPrecision)), s1, color.new(#4CAF4F, 33))
plot_pivot("_____ "+"Pivot " + str.tostring(math.round(pivot, roundPrecision)) + " (" + str.tostring(math.round(tc - bc, roundPrecision + 1)) + ")", pivot, color.new(#FFEB3B, 33))
plot_pivot("_____ "+"R1 " + str.tostring(math.round(r1, roundPrecision)), r1, color.new(#FF9900, 33))
plot_pivot("_____ "+"R2 " + str.tostring(math.round(r2, roundPrecision)), r2, color.new(#FF9900, 33))
plot_pivot("_____ "+"BC " + str.tostring(math.round(bc, roundPrecision)), bc, color.new(#4CAF4F, 33))
plot_pivot("_____ "+"TC " + str.tostring(math.round(tc, roundPrecision)), tc, color.new(#4CAF4F, 33))

// ============================================================
// Draw VF lines across tomorrow's session (09:15-09:15:01)
// ============================================================
plot_Vft("_____ "+"Buy Conf " + str.tostring(buyConfirm), buyConfirm, color.white)
plot_Vft("_____ "+"Sell Conf " + str.tostring(sellConfirm), sellConfirm, color.white)
plot_Vft("_____ "+"T1 " + str.tostring(buyT1), buyT1, color.green)
plot_Vft("_____ "+"T2 " + str.tostring(buyT2), buyT2, color.green)
plot_Vft("_____ "+"T3 " + str.tostring(buyT3), buyT3, color.green)
plot_Vft("_____ "+"T4 " + str.tostring(buyT4), buyT4, color.green)
plot_Vft("_____ "+"T5 " + str.tostring(buyT5), buyT5, color.green)
plot_Vft("_____ "+"T6 " + str.tostring(buyT6), buyT6, color.green)
plot_Vft("_____ "+"T1 " + str.tostring(sellT1), sellT1, color.red)
plot_Vft("_____ "+"T2 " + str.tostring(sellT2), sellT2, color.red)
plot_Vft("_____ "+"T3 " + str.tostring(sellT3), sellT3, color.red)
plot_Vft("_____ "+"T4 " + str.tostring(sellT4), sellT4, color.red)
plot_Vft("_____ "+"T5 " + str.tostring(sellT5), sellT5, color.red)
plot_Vft("_____ "+"T6 " + str.tostring(sellT6), sellT6, color.red)
plot_Vft("_____ "+"Buy Above " + str.tostring(buyAbove), buyAbove, color.gray)
plot_Vft("_____ "+"Sell below " + str.tostring(sellBelow), sellBelow, color.gray)
