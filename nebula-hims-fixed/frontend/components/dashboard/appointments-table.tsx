"use client"

import { Clock, User } from "lucide-react"

interface AppointmentsTableProps {
  appointments?: any[]
  isLoading?: boolean
}

export function AppointmentsTable({ appointments = [], isLoading = false }: AppointmentsTableProps) {
  return (
    <div
      className="rounded-[20px] p-6 h-full"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.05)",
      }}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">Today's Appointments</h3>
        <button className="text-sm text-[#00ffdd] hover:underline">View All</button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="w-6 h-6 border-2 border-[#00ffdd] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-8 text-[#c8cce0]">
          No appointments scheduled for today.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[#c8cce0] text-sm">
                <th className="pb-3 font-medium">Patient</th>
                <th className="pb-3 font-medium">Doctor</th>
                <th className="pb-3 font-medium">Time</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {appointments.slice(0, 5).map((apt: any, i: number) => (
                <tr key={apt.AppointmentID || i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#00ffdd]">
                        <User className="w-4 h-4" />
                      </div>
                      <span className="text-white font-medium">{apt.PatientName || "Unknown Patient"}</span>
                    </div>
                  </td>
                  <td className="py-4 text-[#c8cce0]">{apt.DoctorName || "Unassigned"}</td>
                  <td className="py-4">
                    <div className="flex items-center gap-2 text-[#c8cce0]">
                      <Clock className="w-4 h-4" />
                      {/* ✅ Fixed: DB returns Time, not AppointmentTime */}
                      <span>{apt.Time || apt.AppointmentTime || "TBD"}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-medium capitalize"
                      style={{
                        backgroundColor: apt.AdmissionRecommended
                          ? "rgba(255, 171, 64, 0.1)"
                          : "rgba(90, 180, 255, 0.1)",
                        color: apt.AdmissionRecommended ? "#ffab40" : "#5ab4ff",
                      }}
                    >
                      {apt.AdmissionRecommended ? "Admission Recommended" : "Scheduled"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}