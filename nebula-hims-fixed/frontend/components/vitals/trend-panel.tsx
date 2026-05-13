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

  if (!data || data.length === 0) {
    return <div className="text-[#c8cce0] text-sm text-center py-10">No trend data available</div>
  }

  const width = 500
  const height = 200
  const padding = { top: 20, right: 60, bottom: 40, left: 40 }

  // ✅ CRITICAL FIX: Math.max logic to prevent Divide By Zero crashes
  const minSys = Math.min(...data.map((d) => d.systolic))
  const maxSys = Math.max(...data.map((d) => d.systolic))
  const minDia = Math.min(...data.map((d) => d.diastolic))
  const maxDia = Math.max(...data.map((d) => d.diastolic))
  const minHR = Math.min(...data.map((d) => d.heartRate))
  const maxHR = Math.max(...data.map((d) => d.heartRate))

  const overallMin = type === "bp" ? Math.min(minSys, minDia) - 10 : minHR - 10
  const overallMax = type === "bp" ? Math.max(maxSys, maxDia) + 10 : maxHR + 10

  const getX = (index: number) => padding.left + (index * (width - padding.left - padding.right)) / Math.max(1, data.length - 1)
  
  // Prevent division by zero if all values are exactly the same
  const getY = (value: number) => {
    const range = overallMax - overallMin
    const safeRange = range === 0 ? 1 : range // <-- The Crash Fix
    return height - padding.bottom - ((value - overallMin) / safeRange) * (height - padding.top - padding.bottom)
  }

  const systolicPoints = data.map((d, i) => `${getX(i)},${getY(d.systolic)}`).join(" ")
  const diastolicPoints = data.map((d, i) => `${getX(i)},${getY(d.diastolic)}`).join(" ")
  const hrPoints = data.map((d, i) => `${getX(i)},${getY(d.heartRate)}`).join(" ")

  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: "500/200" }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        
        {data.map((d, i) => (
          <text key={i} x={getX(i)} y={height - padding.bottom + 20} fill="#c8cce0" fontSize="10" textAnchor="middle">
            {new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </text>
        ))}

        {type === "bp" ? (
          <>
            <polyline points={systolicPoints} fill="none" stroke="#ff6b8a" strokeWidth="2" />
            <polyline points={diastolicPoints} fill="none" stroke="#5ab4ff" strokeWidth="2" />
            {data.map((d, i) => (
              <g key={`sys-${i}`} onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)}>
                <circle cx={getX(i)} cy={getY(d.systolic)} r="4" fill="#0f1e4a" stroke="#ff6b8a" strokeWidth="2" className="transition-all hover:r-6 cursor-pointer" />
                {hoveredPoint === i && (
                  <text x={getX(i)} y={getY(d.systolic) - 10} fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">
                    {d.systolic}
                  </text>
                )}
              </g>
            ))}
            {data.map((d, i) => (
              <g key={`dia-${i}`} onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)}>
                <circle cx={getX(i)} cy={getY(d.diastolic)} r="4" fill="#0f1e4a" stroke="#5ab4ff" strokeWidth="2" className="transition-all hover:r-6 cursor-pointer" />
                {hoveredPoint === i && (
                  <text x={getX(i)} y={getY(d.diastolic) + 20} fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">
                    {d.diastolic}
                  </text>
                )}
              </g>
            ))}
          </>
        ) : (
          <>
            <polyline points={hrPoints} fill="none" stroke="#00e676" strokeWidth="2" />
            {data.map((d, i) => (
              <g key={`hr-${i}`} onMouseEnter={() => setHoveredPoint(i)} onMouseLeave={() => setHoveredPoint(null)}>
                <circle cx={getX(i)} cy={getY(d.heartRate)} r="4" fill="#0f1e4a" stroke="#00e676" strokeWidth="2" className="transition-all hover:r-6 cursor-pointer" />
                {hoveredPoint === i && (
                  <text x={getX(i)} y={getY(d.heartRate) - 10} fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">
                    {d.heartRate}
                  </text>
                )}
              </g>
            ))}
          </>
        )}
      </svg>
      {type === "bp" && (
        <div className="absolute top-0 right-0 flex flex-col gap-1 text-[10px]">
          <div className="flex items-center gap-1.5"><div className="w-2 h-0.5 bg-[#ff6b8a]"></div><span className="text-[#c8cce0]">Systolic</span></div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-0.5 bg-[#5ab4ff]"></div><span className="text-[#c8cce0]">Diastolic</span></div>
        </div>
      )}
    </div>
  )
}

export function TrendPanel({ selectedRecord, historicalData }: TrendPanelProps) {
  if (!selectedRecord) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center" style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.10)", borderRadius: "16px" }}>
        <Activity className="w-16 h-16 text-white/20 mb-4" />
        <h3 className="text-white font-bold text-lg mb-2">Select a Record</h3>
        <p className="text-[#c8cce0] text-sm">Click any patient in the table to view their vital trends over time.</p>
      </div>
    )
  }

  const bpStatus = getBPStatus(selectedRecord.bloodPressure.systolic)
  const tempStatus = getTempStatus(selectedRecord.temperature)
  const hrStatus = getHRStatus(selectedRecord.heartRate)
  const bsStatus = getBSStatus(selectedRecord.bloodSugar)

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.10)", borderRadius: "16px" }}>
      <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
        <div>
          <h3 className="text-white font-bold">{selectedRecord.patientName}</h3>
          <p className="text-[#c8cce0] text-xs">Patient ID: {selectedRecord.patientId}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <h4 className="text-[#c8cce0] text-xs uppercase tracking-wider mb-3">Blood Pressure Trend</h4>
          <TrendChart type="bp" data={historicalData} />
        </div>

        <div>
          <h4 className="text-[#c8cce0] text-xs uppercase tracking-wider mb-3">Heart Rate Trend</h4>
          <TrendChart type="hr" data={historicalData} />
        </div>

        <div>
          <h4 className="text-[#c8cce0] text-xs uppercase tracking-wider mb-3">Latest Readings Details</h4>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.04] rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Activity className="w-5 h-5 text-[#ff6b8a]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Blood Pressure</p>
                    <p className="text-white font-bold">{selectedRecord.bloodPressure.systolic}/{selectedRecord.bloodPressure.diastolic} <span className="text-xs font-normal text-[#c8cce0]">mmHg</span></p>
                  </div>
                </div>
                <StatusBadge {...bpStatus} />
              </div>
              
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Thermometer className="w-5 h-5 text-[#ffab40]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Temperature</p>
                    <p className="text-white font-bold">{selectedRecord.temperature} <span className="text-xs font-normal text-[#c8cce0]">°C</span></p>
                  </div>
                </div>
                <StatusBadge {...tempStatus} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-[#00e676]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Heart Rate</p>
                    <p className="text-white font-bold">{selectedRecord.heartRate} <span className="text-xs font-normal text-[#c8cce0]">bpm</span></p>
                  </div>
                </div>
                <StatusBadge {...hrStatus} />
              </div>
            </div>

            <div className="bg-white/[0.04] rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Droplet className="w-5 h-5 text-[#b388ff]" />
                  <div>
                    <p className="text-[#c8cce0] text-xs">Blood Sugar</p>
                    <p className="text-white font-bold">{selectedRecord.bloodSugar} <span className="text-xs font-normal text-[#c8cce0]">mg/dL</span></p>
                  </div>
                </div>
                <StatusBadge {...bsStatus} />
              </div>

              <div className="flex items-center gap-3 mb-2 pt-2 border-t border-white/10">
                <Scale className="w-5 h-5 text-[#5ab4ff]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Weight</p>
                  <p className="text-white font-bold">{selectedRecord.weight} <span className="text-xs font-normal text-[#c8cce0]">kg</span></p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <Ruler className="w-5 h-5 text-[#c8cce0]" />
                <div>
                  <p className="text-[#c8cce0] text-xs">Height</p>
                  <p className="text-white font-bold">{selectedRecord.height} <span className="text-xs font-normal text-[#c8cce0]">cm</span></p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.08]">
            <p className="text-[#c8cce0] text-xs">Recorded on</p>
            <p className="text-white text-sm">
              {new Date(selectedRecord.recordedDate).toLocaleDateString()} at {new Date(selectedRecord.recordedDate).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}