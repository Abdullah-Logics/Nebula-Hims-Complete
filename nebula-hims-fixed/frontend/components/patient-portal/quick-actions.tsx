"use client"

import { useRouter } from "next/navigation"
import { Plus, Calendar, FileText, CreditCard } from "lucide-react"

interface QuickActionsProps {
  onBookAppointment?: () => void
}

export function QuickActions({ onBookAppointment }: QuickActionsProps) {
  const router = useRouter()

  const actions = [
    {
      title: "Book Appointment",
      description: "Schedule a new visit",
      icon: Plus,
      color: "#00ffdd",
      onClick: () => onBookAppointment ? onBookAppointment() : router.push("/patient-dashboard?tab=appointments"),
    },
    {
      title: "View Schedule",
      description: "Check upcoming visits",
      icon: Calendar,
      color: "#9b6dff",
      onClick: () => router.push("/patient-dashboard?tab=appointments"),
    },
    {
      title: "Request Refill",
      description: "Renew prescriptions",
      icon: FileText,
      color: "#5ab4ff",
      onClick: () => router.push("/patient-dashboard?tab=prescriptions"),
    },
    {
      title: "Pay Bills",
      description: "Settle pending invoices",
      icon: CreditCard,
      color: "#ffab40",
      onClick: () => router.push("/patient-dashboard?tab=billing"),
    },
  ]

  return (
    <div
      className="rounded-[20px] p-6"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.05)",
      }}
    >
      <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
        {actions.map((action, i) => (
          <button
            key={i}
            onClick={action.onClick}
            className="flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-white/[0.05] text-left border border-transparent hover:border-white/10 group w-full"
          >
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110 flex-shrink-0"
              style={{ backgroundColor: `${action.color}15` }}
            >
              <action.icon className="w-6 h-6" style={{ color: action.color }} />
            </div>
            <div>
              <p className="text-white font-bold">{action.title}</p>
              <p className="text-sm text-[#c8cce0]">{action.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}