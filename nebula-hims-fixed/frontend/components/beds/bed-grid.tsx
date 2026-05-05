"use client"

import {
  BedDouble,
  Wrench,
  Eye,
  Pencil,
  Stethoscope,
  Heart,
  Thermometer,
  UserPlus,
} from "lucide-react"
import type { Bed } from "./types"

interface BedGridProps {
  beds: Bed[]
  onViewDetails: (bed: Bed) => void
  onEditAssignment: (bed: Bed) => void
  onAssignPatient: (bed: Bed) => void
}

export function BedGrid({
  beds,
  onViewDetails,
  onEditAssignment,
  onAssignPatient,
}: BedGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 px-8 py-4">
      {beds.map((bed) => (
        <BedCard
          key={bed.id}
          bed={bed}
          onViewDetails={() => onViewDetails(bed)}
          onEditAssignment={() => onEditAssignment(bed)}
          onAssignPatient={() => onAssignPatient(bed)}
        />
      ))}
    </div>
  )
}

interface BedCardProps {
  bed: Bed
  onViewDetails: () => void
  onEditAssignment: () => void
  onAssignPatient: () => void
}

function BedCard({
  bed,
  onViewDetails,
  onEditAssignment,
  onAssignPatient,
}: BedCardProps) {
  if (bed.status === "occupied") {
    return (
      <div
        className="relative p-4 rounded-2xl transition-all hover:scale-[1.02] cursor-pointer"
        style={{
          background: "rgba(255, 107, 138, 0.10)",
          border: "1px solid rgba(255, 107, 138, 0.30)",
          boxShadow: "0 0 20px rgba(255, 107, 138, 0.15)",
        }}
      >
        <div className="flex items-start justify-between mb-2">
          <BedDouble className="w-5 h-5 text-[#ff6b8a]" />
          <span className="text-white font-bold text-xs">Bed #{bed.bedNumber}</span>
        </div>

        <p className="text-white font-bold text-sm mb-1 truncate">
          {bed.patientName}
        </p>

        <span
          className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mb-2"
          style={{
            background: "rgba(0, 230, 118, 0.15)",
            color: "#00e676",
          }}
        >
          Admitted
        </span>

        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-1 text-[#c8cce0] text-[10px]">
            <Stethoscope className="w-3 h-3" />
            <span className="truncate">{bed.doctor}</span>
          </div>
          <div className="flex items-center gap-1 text-[#c8cce0] text-[10px]">
            <UserPlus className="w-3 h-3" />
            <span className="truncate">{bed.nurse}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Heart className="w-3 h-3 text-[#ff6b8a]" />
            <span className="text-white text-[10px]">{bed.bp}</span>
          </div>
          <div className="flex items-center gap-1">
            <Thermometer className="w-3 h-3 text-[#ffab40]" />
            <span className="text-white text-[10px]">{bed.temp}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onViewDetails()
            }}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
            title="View Details"
            style={{ color: "#5ab4ff" }}
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEditAssignment()
            }}
            className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
            title="Edit Assignment"
            style={{ color: "#ffab40" }}
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    )
  }

  if (bed.status === "available") {
    return (
      <div
        className="relative p-4 rounded-2xl transition-all hover:scale-[1.02] flex flex-col"
        style={{
          background: "rgba(0, 230, 118, 0.06)",
          border: "1px solid rgba(0, 230, 118, 0.20)",
          boxShadow: "0 0 20px rgba(0, 230, 118, 0.10)",
        }}
      >
        <div className="flex items-start justify-between mb-4">
          <BedDouble className="w-5 h-5 text-[#00e676]" />
          <span className="text-white font-bold text-xs">Bed #{bed.bedNumber}</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center py-4">
          <p className="text-[#00e676] font-bold text-sm mb-1">Available</p>
          <p className="text-[#c8cce0] text-[10px]">Ready for admission</p>
        </div>

        <button
          onClick={onAssignPatient}
          className="w-full py-2 rounded-lg text-[10px] font-medium transition-colors"
          style={{
            border: "1px solid #00e676",
            color: "#00e676",
            background: "transparent",
          }}
        >
          Assign Patient
        </button>
      </div>
    )
  }

  // Maintenance
  return (
    <div
      className="relative p-4 rounded-2xl transition-all hover:scale-[1.02] flex flex-col"
      style={{
        background: "rgba(255, 171, 64, 0.06)",
        border: "1px solid rgba(255, 171, 64, 0.20)",
        boxShadow: "0 0 20px rgba(255, 171, 64, 0.10)",
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <Wrench className="w-5 h-5 text-[#ffab40]" />
        <span className="text-white font-bold text-xs">Bed #{bed.bedNumber}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-4">
        <p className="text-[#ffab40] font-bold text-sm mb-1 text-center">
          Under Maintenance
        </p>
        <p className="text-[#c8cce0] text-[10px] text-center">
          Temporarily unavailable
        </p>
      </div>
    </div>
  )
}
