"use client"

import { Eye, Pencil, Trash2 } from "lucide-react"
import type { Bed } from "./types"

interface BedListProps {
  beds: Bed[]
  onViewDetails: (bed: Bed) => void
  onEditAssignment: (bed: Bed) => void
  onDelete: (bed: Bed) => void
}

export function BedList({
  beds,
  onViewDetails,
  onEditAssignment,
  onDelete,
}: BedListProps) {
  return (
    <div
      className="mx-8 my-4 rounded-2xl overflow-hidden"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      <table className="w-full">
        <thead>
          <tr style={{ background: "rgba(255, 255, 255, 0.10)" }}>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Bed No
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Patient Name
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Assigned Doctor
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Assigned Nurse
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              BP
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Temperature
            </th>
            <th className="px-4 py-3 text-left text-[#00ffdd] text-xs font-semibold uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {beds.map((bed) => (
            <tr
              key={bed.id}
              className="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td className="px-4 py-3 text-white text-sm font-medium">
                Bed #{bed.bedNumber}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={bed.status} />
              </td>
              <td className="px-4 py-3 text-white text-sm">
                {bed.patientName || "—"}
              </td>
              <td className="px-4 py-3 text-white text-sm">
                {bed.doctor || "—"}
              </td>
              <td className="px-4 py-3 text-white text-sm">
                {bed.nurse || "—"}
              </td>
              <td className="px-4 py-3 text-white text-sm">{bed.bp || "—"}</td>
              <td className="px-4 py-3 text-white text-sm">{bed.temp || "—"}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onViewDetails(bed)}
                    className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                    title="View Details"
                    style={{ color: "#5ab4ff" }}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEditAssignment(bed)}
                    className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                    title="Edit Assignment"
                    style={{ color: "#ffab40" }}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(bed)}
                    className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                    title="Delete"
                    style={{ color: "#ff6b8a" }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StatusBadge({ status }: { status: Bed["status"] }) {
  const styles = {
    occupied: {
      background: "rgba(255, 107, 138, 0.15)",
      color: "#ff6b8a",
      text: "Occupied",
    },
    available: {
      background: "rgba(0, 230, 118, 0.15)",
      color: "#00e676",
      text: "Available",
    },
    maintenance: {
      background: "rgba(255, 171, 64, 0.15)",
      color: "#ffab40",
      text: "Maintenance",
    },
  }

  const style = styles[status]

  return (
    <span
      className="inline-block px-2 py-1 rounded-full text-xs font-medium"
      style={{ background: style.background, color: style.color }}
    >
      {style.text}
    </span>
  )
}
