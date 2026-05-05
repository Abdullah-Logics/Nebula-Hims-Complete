"use client"

import { Search, Eye, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface VitalRecord {
  id: string
  patientName: string
  patientId: string
  bloodPressure: { systolic: number; diastolic: number }
  temperature: number
  heartRate: number
  bloodSugar: number
  weight: number
  height: number
  recordedDate: string
  recordedBy: string
}

interface VitalsTableProps {
  records: VitalRecord[]
  selectedId: string | null
  onSelect: (record: VitalRecord) => void
  onView: (record: VitalRecord) => void
  onEdit: (record: VitalRecord) => void
  onDelete: (record: VitalRecord) => void
  searchTerm: string
  onSearchChange: (value: string) => void
  dateFilter: string
  onDateFilterChange: (value: string) => void
}

function getBPStatus(systolic: number): { label: string; color: string; bg: string } {
  if (systolic < 120) return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
  if (systolic < 140) return { label: "Elevated", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  return { label: "High", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
}

function getTempStatus(temp: number): { label: string; color: string; bg: string } {
  if (temp < 37.5) return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
  if (temp < 38.5) return { label: "Mild", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  return { label: "Fever", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
}

function getHRStatus(hr: number): { label: string; color: string; bg: string } {
  if (hr >= 60 && hr <= 100) return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
  if (hr > 100 && hr < 120) return { label: "Elevated", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  return { label: "Critical", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
}

function getBSStatus(bs: number): { label: string; color: string; bg: string } {
  if (bs < 140) return { label: "Normal", color: "#00e676", bg: "rgba(0,230,118,0.15)" }
  if (bs < 200) return { label: "Borderline", color: "#ffab40", bg: "rgba(255,171,64,0.15)" }
  return { label: "High", color: "#ff6b8a", bg: "rgba(255,107,138,0.15)" }
}

function StatusBadge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <span
      className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-medium"
      style={{ color, backgroundColor: bg }}
    >
      {label}
    </span>
  )
}

export function VitalsTable({
  records,
  selectedId,
  onSelect,
  onView,
  onEdit,
  onDelete,
  searchTerm,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
}: VitalsTableProps) {
  return (
    <div className="mx-8 bg-white/[0.05] border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
        <h2 className="text-white font-bold text-base">All Vitals Records</h2>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]" />
            <input
              type="text"
              placeholder="Search by patient name..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-56 pl-9 pr-4 py-2 rounded-lg bg-white/[0.08] border border-white/10 text-white placeholder:text-[#c8cce0] text-sm focus:outline-none focus:border-[#00ffdd]/50"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value)}
            className="px-4 py-2 rounded-lg bg-white/[0.08] border border-white/10 text-white text-sm focus:outline-none focus:border-[#00ffdd]/50 appearance-none cursor-pointer"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-white/10">
              {[
                "Patient Name",
                "Blood Pressure",
                "Temperature",
                "Heart Rate",
                "Blood Sugar",
                "Weight",
                "Height",
                "Recorded Date",
                "Actions",
              ].map((header, i) => (
                <th
                  key={header}
                  className="px-4 py-3 text-left text-[#00ffdd] text-xs uppercase tracking-wider font-semibold border-r border-white/[0.05] last:border-r-0"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((record) => {
              const isSelected = selectedId === record.id
              const bpStatus = getBPStatus(record.bloodPressure.systolic)
              const tempStatus = getTempStatus(record.temperature)
              const hrStatus = getHRStatus(record.heartRate)
              const bsStatus = getBSStatus(record.bloodSugar)

              return (
                <tr
                  key={record.id}
                  onClick={() => onSelect(record)}
                  className={`cursor-pointer transition-colors border-b border-white/[0.05] ${
                    isSelected
                      ? "bg-[#00ffdd]/[0.08] border-l-[3px] border-l-[#00ffdd]"
                      : "hover:bg-white/[0.04]"
                  }`}
                >
                  <td className={`px-4 py-3 text-sm ${isSelected ? "text-white font-medium" : "text-white"}`}>
                    {record.patientName}
                  </td>
                  <td className="px-4 py-3 text-sm text-white">
                    {record.bloodPressure.systolic}/{record.bloodPressure.diastolic} mmHg
                    <StatusBadge {...bpStatus} />
                  </td>
                  <td className="px-4 py-3 text-sm text-white">
                    {record.temperature.toFixed(1)}°C
                    <StatusBadge {...tempStatus} />
                  </td>
                  <td className="px-4 py-3 text-sm text-white">
                    {record.heartRate} bpm
                    <StatusBadge {...hrStatus} />
                  </td>
                  <td className="px-4 py-3 text-sm text-white">
                    {record.bloodSugar} mg/dL
                    <StatusBadge {...bsStatus} />
                  </td>
                  <td className="px-4 py-3 text-sm text-white">{record.weight} kg</td>
                  <td className="px-4 py-3 text-sm text-white">{record.height} cm</td>
                  <td className="px-4 py-3 text-sm text-[#c8cce0]">{record.recordedDate}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onView(record)
                            }}
                            className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-[#5ab4ff]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-[#0f1e4a] border-white/15 text-white">
                          View Full Vitals
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onEdit(record)
                            }}
                            className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
                          >
                            <Pencil className="w-4 h-4 text-[#ffab40]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-[#0f1e4a] border-white/15 text-white">
                          Edit Vitals
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onDelete(record)
                            }}
                            className="p-1.5 rounded-md hover:bg-white/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-[#ff6b8a]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-[#0f1e4a] border-white/15 text-white">
                          Delete Vitals
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.08]">
        <p className="text-sm text-[#c8cce0]">Showing 1-6 of 1,248 records</p>
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-lg hover:bg-white/10 text-[#c8cce0] transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          {[1, 2, 3].map((page) => (
            <button
              key={page}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                page === 1
                  ? "text-white"
                  : "text-[#c8cce0] hover:bg-white/10"
              }`}
              style={
                page === 1
                  ? { background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }
                  : undefined
              }
            >
              {page}
            </button>
          ))}
          <button className="p-2 rounded-lg hover:bg-white/10 text-[#c8cce0] transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export { getBPStatus, getTempStatus, getHRStatus, getBSStatus }
