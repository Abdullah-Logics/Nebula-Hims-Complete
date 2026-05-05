"use client"

import { Clock, Calendar, User } from "lucide-react"

interface AppointmentsTableProps {
  appointments?: any[]
  isLoading?: boolean
}

export function AppointmentsTable({ appointments = [], isLoading = false }: AppointmentsTableProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00ffdd] border-t-transparent"></div>
      </div>
    )
  }

  if (!appointments || appointments.length === 0) {
    return (
      <div className="text-center py-12 text-[#c8cce0] bg-white/[0.02] border border-white/10 rounded-xl">
        <p>No appointments found in your record.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 text-[#c8cce0] text-sm">
            <th className="pb-4 font-medium">Doctor / Department</th>
            <th className="pb-4 font-medium">Date</th>
            <th className="pb-4 font-medium">Time</th>
            <th className="pb-4 font-medium text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {appointments.map((apt: any) => (
            <tr key={apt.AppointmentID} className="group hover:bg-white/[0.02] transition-colors">
              <td className="py-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#00ffdd]/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-[#00ffdd]" />
                  </div>
                  <div>
                    {/* ✅ Real DB column: DoctorName */}
                    <p className="text-white font-medium">{apt.DoctorName || "Nebula Specialist"}</p>
                    <p className="text-xs text-[#c8cce0]">{apt.DepartmentName || "General"}</p>
                  </div>
                </div>
              </td>
              <td className="py-4 text-[#c8cce0]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {/* ✅ Real DB column: Date */}
                  {apt.Date ? new Date(apt.Date).toLocaleDateString("en-PK") : "—"}
                </div>
              </td>
              <td className="py-4 text-[#c8cce0]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {/* ✅ Real DB column: Time */}
                  {apt.Time || "—"}
                </div>
              </td>
              <td className="py-4 text-right">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  apt.AdmissionRecommended
                    ? "bg-yellow-500/10 text-yellow-400"
                    : "bg-[#00ffdd]/10 text-[#00ffdd]"
                }`}>
                  {apt.AdmissionRecommended ? "Admission Recommended" : "Scheduled"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}