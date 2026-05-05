"use client"

import { useState } from "react"
import { Activity, Heart, Thermometer, Droplet, Scale, Ruler } from "lucide-react"
import type { VitalRecord } from "./vitals-table"
import { getBPStatus, getTempStatus, getHRStatus, getBSStatus } from "./vitals-table"

interface TrendPanelProps {
  selectedRecord: VitalRecord | null
  historicalData: { date: string; systolic: number; diastolic: number; heartRate: number }[]
}

function StatusBadge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span
      className="px-2 py-0.5 rounded-full text-[10px] font-medium"
      style={{ color, backgroundColor: bg }}
    >
      {label}
    </span>
  )
}

function TrendChart({
  type,
  data,
}: {
  type: "bp" | "hr"
  data: { date: string; systolic: number; diastolic: number; heartRate: number }[]
}) {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null)

  // Safety check: if data is empty, don't try to draw
  if (!data || data.length === 0) {
    return <div className="text-[#c8cce0] text-sm text-center py-10">No trend data available</div>
  }

  const width = 500
  const height = 200
  const padding = { top: 20, right: 60, bottom: 40, left: 50 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const values = type === "bp" 
    ? data.flatMap(d => [d.systolic, d.diastolic]).filter(v => typeof v === 'number' && !isNaN(v))
    : data.map(d => d.heartRate).filter(v => typeof v === 'number' && !isNaN(v))
  
  // Prevent Infinity if values array is empty
  let minY = values.length > 0 ? Math.min(...values) - 10 : 0
  let maxY = values.length > 0 ? Math.max(...values) + 10 : 100
  
  // Prevent division by zero if all values are exactly the same
  if (maxY === minY) {
      maxY += 10;
      minY -= 10;
  }

  const threshold = type === "bp" ? 140 : 100

  // Guard against division by zero
  const getX = (index: number) => padding.left + (data.length > 1 ? (index / (data.length - 1)) * chartWidth : chartWidth / 2)
  const getY = (value: number) => {
    if (typeof value !== 'number' || isNaN(value)) return padding.top + chartHeight;
    return padding.top + ((maxY - value) / (maxY - minY)) * chartHeight;
  }

  const createPath = (values: number[]) => {
    return values
      .filter(v => typeof v === 'number' && !isNaN(v))
      .map((v, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(v)}`)
      .join(" ")
  }

  return (
    <div className="bg-white/[0.03] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-4 rounded-full bg-[#00ffdd]" />
        <h4 className="text-[#00ffdd] text-xs uppercase tracking-wider">
          {type === "bp" ? "Blood Pressure Trend — Last 5 Readings" : "Heart Rate Trend — Last 5 Readings"}
        </h4>
      </div>
      
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1={padding.left}
            y1={padding.top + (i * chartHeight) / 4}
            x2={width - padding.right}
            y2={padding.top + (i * chartHeight) / 4}
            stroke="rgba(255,255,255,0.05)"
          />
        ))}

        {/* Threshold line - Wrapped in safety check to fix NaN error */}
        {!isNaN(getY(threshold)) && (
           <>
            <line
              x1={padding.left}
              y1={getY(threshold)}
              x2={width - padding.right}
              y2={getY(threshold)}
              stroke="#ff6b8a"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <text
              x={width - padding.right + 5}
              y={getY(threshold) + 4}
              fill="#ff6b8a"
              fontSize={9}
            >
              {type === "bp" ? "High BP" : "Elevated"}
            </text>
          </>
        )}

        {type === "bp" ? (
          <>
            {/* Systolic line */}
            <path
              d={createPath(data.map(d => d.systolic))}
              fill="none"
              stroke="#00ffdd"
              strokeWidth={2}
              strokeDasharray="6 3"
            />
            {/* Diastolic line */}
            <path
              d={createPath(data.map(d => d.diastolic))}
              fill="none"
              stroke="#b388ff"
              strokeWidth={2}
              strokeDasharray="6 3"
            />
            {/* Data points */}
            {data.map((d, i) => (
              <g key={i}>
                {!isNaN(getY(d.systolic)) && (
                   <circle
                     cx={getX(i)}
                     cy={getY(d.systolic)}
                     r={hoveredPoint === i ? 6 : 4}
                     fill="#00ffdd"
                     className="cursor-pointer transition-all"
                     onMouseEnter={() => setHoveredPoint(i)}
                     onMouseLeave={() => setHoveredPoint(null)}
                   />
                )}
                {!isNaN(getY(d.diastolic)) && (
                   <circle
                     cx={getX(i)}
                     cy={getY(d.diastolic)}
                     r={hoveredPoint === i ? 6 : 4}
                     fill="#b388ff"
                     className="cursor-pointer transition-all"
                     onMouseEnter={() => setHoveredPoint(i)}
                     onMouseLeave={() => setHoveredPoint(null)}
                   />
                )}
              </g>
            ))}
          </>
        ) : (
          <>
            {/* Heart rate line */}
            <path
              d={createPath(data.map(d => d.heartRate))}
              fill="none"
              stroke="#00e676"
              strokeWidth={2}
              strokeDasharray="6 3"
            />
            {/* Data points */}
            {data.map((d, i) => (
               !isNaN(getY(d.heartRate)) && (
                 <circle
                   key={i}
                   cx={getX(i)}
                   cy={getY(d.heartRate)}
                   r={hoveredPoint === i ? 6 : 4}
                   fill="#00e676"
                   className="cursor-pointer transition-all"
                   onMouseEnter={() => setHoveredPoint(i)}
                   onMouseLeave={() => setHoveredPoint(null)}
                 />
               )
            ))}
          </>
        )}

        {/* X axis labels */}
        {data.map((d, i) => (
          <text
            key={`x-${i}`}
            x={getX(i)}
            y={height - 10}
            textAnchor="middle"
            fill="#c8cce0"
            fontSize={10}
          >
            {d.date}
          </text>
        ))}

        {/* Y axis labels */}
        {[0, 1, 2, 3, 4].map((i) => {
          const value = Math.round(maxY - (i * (maxY - minY)) / 4)
          return (
            <text
              key={`y-${i}`}
              x={padding.left - 10}
              y={padding.top + (i * chartHeight) / 4 + 4}
              textAnchor="end"
              fill="#c8cce0"
              fontSize={10}
            >
              {value}
            </text>
          )
        })}

        {/* Tooltip */}
        {hoveredPoint !== null && data[hoveredPoint] && (
          <g>
            <rect
              x={getX(hoveredPoint) - 50}
              y={getY(type === "bp" ? (data[hoveredPoint].systolic || 0) : (data[hoveredPoint].heartRate || 0)) - 55}
              width={100}
              height={type === "bp" ? 50 : 35}
              rx={8}
              fill="rgba(15,30,74,0.95)"
              stroke="rgba(255,255,255,0.15)"
            />
            <text
              x={getX(hoveredPoint)}
              y={getY(type === "bp" ? (data[hoveredPoint].systolic || 0) : (data[hoveredPoint].heartRate || 0)) - 38}
              textAnchor="middle"
              fill="white"
              fontSize={10}
            >
              {data[hoveredPoint].date}
            </text>
            {type === "bp" ? (
              <>
                <text
                  x={getX(hoveredPoint)}
                  y={getY(data[hoveredPoint].systolic || 0) - 24}
                  textAnchor="middle"
                  fill="#00ffdd"
                  fontSize={10}
                >
                  Sys: {data[hoveredPoint].systolic || '--'}
                </text>
                <text
                  x={getX(hoveredPoint)}
                  y={getY(data[hoveredPoint].systolic || 0) - 10}
                  textAnchor="middle"
                  fill="#b388ff"
                  fontSize={10}
                >
                  Dia: {data[hoveredPoint].diastolic || '--'}
                </text>
              </>
            ) : (
              <text
                x={getX(hoveredPoint)}
                y={getY(data[hoveredPoint].heartRate || 0) - 24}
                textAnchor="middle"
                fill="#00e676"
                fontSize={10}
              >
                HR: {data[hoveredPoint].heartRate || '--'} bpm
              </text>
            )}
          </g>
        )}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4">
        {type === "bp" ? (
          <>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#00ffdd]" />
              <span className="text-[#c8cce0] text-xs">Systolic</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-[#b388ff]" />
              <span className="text-[#c8cce0] text-xs">Diastolic</span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#00e676]" />
            <span className="text-[#c8cce0] text-xs">Heart Rate</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function TrendPanel({ selectedRecord, historicalData }: TrendPanelProps) {
  const [activeTab, setActiveTab] = useState<"bp" | "hr">("bp")

  if (!selectedRecord) {
    return (
      <div className="mx-8 bg-white/[0.05] border border-white/10 rounded-2xl p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <Activity className="w-16 h-16 text-[#00ffdd]/30 mb-4" />
          <h3 className="text-white font-bold text-lg mb-2">Select a patient above</h3>
          <p className="text-[#c8cce0] text-sm">
            Click any vitals row to view their health trend and detailed readings
          </p>
        </div>
      </div>
    )
  }

  const bpStatus = getBPStatus(selectedRecord.bloodPressure.systolic)
  const tempStatus = getTempStatus(selectedRecord.temperature)
  const hrStatus = getHRStatus(selectedRecord.heartRate)
  const bsStatus = getBSStatus(selectedRecord.bloodSugar)

  return (
    <div className="mx-8 bg-white/[0.05] border border-[#00ffdd]/20 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <h2 className="text-white font-bold text-base">Vitals Trend</h2>
          <span className="px-3 py-1 rounded-full text-[#00ffdd] text-sm bg-[#00ffdd]/10">
            {selectedRecord.patientName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("bp")}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "bp"
                ? "bg-[#00ffdd]/15 border border-[#00ffdd]/30 text-[#00ffdd]"
                : "text-[#c8cce0] hover:text-white"
            }`}
          >
            BP Trend
          </button>
          <button
            onClick={() => setActiveTab("hr")}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "hr"
                ? "bg-[#00ffdd]/15 border border-[#00ffdd]/30 text-[#00ffdd]"
                : "text-[#c8cce0] hover:text-white"
            }`}
          >
            Heart Rate Trend
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="h-px bg-white/[0.08] mb-4" />

        <div className="grid grid-cols-1 lg:grid-cols-[65%_35%] gap-4">
          {/* Chart */}
          <TrendChart type={activeTab} data={historicalData} />

          {/* Latest Readings */}
          <div className="bg-white/[0.03] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-4 rounded-full bg-[#b388ff]" />
              <h4 className="text-[#b388ff] text-xs uppercase tracking-wider">Latest Readings</h4>
            </div>

            <div className="space-y-3">
              {/* Blood Pressure */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-[#00ffdd]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Blood Pressure</p>
                    <p className="text-white font-bold">
                      {selectedRecord.bloodPressure.systolic}/{selectedRecord.bloodPressure.diastolic} mmHg
                    </p>
                  </div>
                </div>
                <StatusBadge {...bpStatus} />
              </div>

              {/* Temperature */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Thermometer className="w-5 h-5 text-[#ffab40]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Temperature</p>
                    <p className="text-white font-bold">{selectedRecord.temperature.toFixed(1)}°C</p>
                  </div>
                </div>
                <StatusBadge {...tempStatus} />
              </div>

              {/* Heart Rate */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-[#00e676]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Heart Rate</p>
                    <p className="text-white font-bold">{selectedRecord.heartRate} bpm</p>
                  </div>
                </div>
                <StatusBadge {...hrStatus} />
              </div>

              {/* Blood Sugar */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Droplet className="w-5 h-5 text-[#b388ff]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Blood Sugar</p>
                    <p className="text-white font-bold">{selectedRecord.bloodSugar} mg/dL</p>
                  </div>
                </div>
                <StatusBadge {...bsStatus} />
              </div>

              {/* Weight */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center gap-3">
                <Scale className="w-5 h-5 text-[#5ab4ff]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Weight</p>
                  <p className="text-white font-bold">{selectedRecord.weight} kg</p>
                </div>
              </div>

              {/* Height */}
              <div className="bg-white/[0.04] rounded-lg p-3 flex items-center gap-3">
                <Ruler className="w-5 h-5 text-[#c8cce0]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Height</p>
                  <p className="text-white font-bold">{selectedRecord.height} cm</p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.08]">
              <p className="text-[#c8cce0] text-xs">Recorded on</p>
              <p className="text-white text-sm">{selectedRecord.recordedDate}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}