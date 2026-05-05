"use client"

import { Eye, Pencil, Trash2, Flag, Stethoscope, Sparkles } from "lucide-react"

export interface Appointment {
  id: string
  patientName: string
  doctor: string
  department: string
  date: string
  time: string
  isFlagged: boolean
  status: "scheduled" | "completed" | "cancelled" | "pending"
}

interface AppointmentsTableProps {
  appointments: Appointment[]
  onView: (apt: Appointment) => void
  onReschedule: (apt: Appointment) => void
  onCancel: (apt: Appointment) => void
  onFlag: (apt: Appointment) => void
  onEntertain?: (apt: Appointment) => void   // ✅ new
  onAISummary?: (apt: Appointment) => void   // ✅ new
}

const statusStyles: Record<string, { bg: string; text: string; border: string }> = {
  scheduled: {
    bg: "rgba(79, 142, 247, 0.15)",
    text: "#4f8ef7",
    border: "rgba(79, 142, 247, 0.3)",
  },
  completed: {
    bg: "rgba(0, 230, 118, 0.15)",
    text: "#00e676",
    border: "rgba(0, 230, 118, 0.3)",
  },
  cancelled: {
    bg: "rgba(255, 107, 107, 0.15)",
    text: "#ff6b6b",
    border: "rgba(255, 107, 107, 0.3)",
  },
  pending: {
    bg: "rgba(255, 171, 64, 0.15)",
    text: "#ffab40",
    border: "rgba(255, 171, 64, 0.3)",
  },
}

const statusLabels: Record<string, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
  pending: "Pending Admission",
}

export function AppointmentsTable({
  appointments,
  onView,
  onReschedule,
  onCancel,
  onFlag,
  onEntertain,
  onAISummary,
}: AppointmentsTableProps) {
  return (
    <div
      className="mx-8 rounded-2xl overflow-hidden"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      <table className="w-full">
        <thead>
          <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.10)" }}>
            {["ID", "Patient Name", "Doctor", "Department", "Date", "Time", "Admission Flag", "Status", "Actions"].map(
              (header, idx) => (
                <th
                  key={header}
                  className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[#00ffdd]"
                  style={{
                    borderRight: idx < 8 ? "1px solid rgba(255, 255, 255, 0.05)" : "none",
                  }}
                >
                  {header}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {appointments.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-4 py-12 text-center text-[#c8cce0]">
                No appointments found.
              </td>
            </tr>
          ) : (
            appointments.map((apt) => (
              <tr
                key={apt.id}
                className="transition-colors hover:bg-white/[0.08]"
                style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}
              >
                <td className="px-4 py-4 text-white text-sm">{apt.id}</td>
                <td className="px-4 py-4 text-white text-sm font-medium">{apt.patientName}</td>
                <td className="px-4 py-4 text-[#c8cce0] text-sm">{apt.doctor}</td>
                <td className="px-4 py-4 text-[#c8cce0] text-sm">{apt.department}</td>
                <td className="px-4 py-4 text-white text-sm">{apt.date}</td>
                <td className="px-4 py-4 text-white text-sm">{apt.time}</td>
                <td className="px-4 py-4">
                  {apt.isFlagged ? (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: "rgba(255, 171, 64, 0.15)",
                        color: "#ffab40",
                        border: "1px solid rgba(255, 171, 64, 0.3)",
                      }}
                    >
                      <Flag className="w-3 h-3" />
                      Flagged
                    </span>
                  ) : (
                    <span className="text-[#c8cce0] text-sm">—</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <span
                    className="inline-flex px-3 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: statusStyles[apt.status]?.bg ?? statusStyles.scheduled.bg,
                      color: statusStyles[apt.status]?.text ?? statusStyles.scheduled.text,
                      border: `1px solid ${statusStyles[apt.status]?.border ?? statusStyles.scheduled.border}`,
                    }}
                  >
                    {statusLabels[apt.status] ?? "Scheduled"}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5 flex-wrap">

                    {/* Existing action buttons */}
                    <button
                      onClick={() => onView(apt)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors group"
                      title="View"
                    >
                      <Eye className="w-4 h-4 text-[#5ab4ff] group-hover:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => onReschedule(apt)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors group"
                      title="Reschedule"
                    >
                      <Pencil className="w-4 h-4 text-[#ffd93d] group-hover:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => onCancel(apt)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors group"
                      title="Cancel"
                    >
                      <Trash2 className="w-4 h-4 text-[#ff6b8a] group-hover:scale-110 transition-transform" />
                    </button>
                    {apt.status === "scheduled" && !apt.isFlagged && (
                      <button
                        onClick={() => onFlag(apt)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors group"
                        title="Flag for Admission"
                      >
                        <Flag className="w-4 h-4 text-[#ffab40] group-hover:scale-110 transition-transform" />
                      </button>
                    )}

                    {/* ✅ Entertain button */}
                    {onEntertain && (
                      <button
                        onClick={() => onEntertain(apt)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-white text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: "linear-gradient(135deg, #00ffdd, #5ab4ff)" }}
                        title="Entertain — Issue Consultation & Prescription"
                      >
                        <Stethoscope className="w-3.5 h-3.5" />
                        Entertain
                      </button>
                    )}

                    {/* ✅ AI Summary button */}
                    {onAISummary && (
                      <button
                        onClick={() => onAISummary(apt)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-white text-xs font-semibold transition-all hover:scale-105"
                        style={{ background: "linear-gradient(135deg, #9b6dff, #b388ff)" }}
                        title="AI Patient History Summary"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        AI
                      </button>
                    )}

                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}