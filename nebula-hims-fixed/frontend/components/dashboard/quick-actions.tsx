"use client"

import { useRouter } from "next/navigation"
import { CalendarPlus, UserPlus, UserCog, Package, ChevronRight, Zap } from "lucide-react"

const actions = [
  { 
    label: "Book Appointment", 
    description: "Schedule a new patient visit",
    icon: CalendarPlus, 
    accent: "#9b6dff", // Purple
    bg: "rgba(155, 109, 255, 0.1)",
    href: "/appointments" 
  },
  { 
    label: "Admit Patient", 
    description: "Process new hospital admission",
    icon: UserPlus, 
    accent: "#00ffdd", // Teal
    bg: "rgba(0, 255, 221, 0.1)",
    href: "/admissions" 
  },
  { 
    label: "Add Employee", 
    description: "Register new medical staff",
    icon: UserCog, 
    accent: "#5ab4ff", // Blue
    bg: "rgba(90, 180, 255, 0.1)",
    href: "/employees" 
  },
  { 
    label: "Restock Medicine", 
    description: "Update pharmacy inventory",
    icon: Package, 
    accent: "#fb8c00", // Orange
    bg: "rgba(251, 140, 0, 0.1)",
    href: "/medicines" 
  },
]

export function QuickActions() {
  const router = useRouter()

  return (
    <div 
      className="rounded-2xl p-6 h-full flex flex-col"
      style={{ 
        backgroundColor: "rgba(255, 255, 255, 0.03)", 
        border: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(10px)"
      }}
    >
      <div className="flex items-center gap-2 mb-6">
        <Zap className="w-5 h-5 text-[#00ffdd]" />
        <h2 className="text-white font-bold text-lg">Quick Actions</h2>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <button
              key={action.label}
              onClick={() => router.push(action.href)}
              className="group flex items-center justify-between p-4 rounded-xl transition-all duration-300"
              style={{ 
                backgroundColor: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.05)"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)"
                e.currentTarget.style.borderColor = `${action.accent}50`
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.04)"
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.05)"
              }}
            >
              <div className="flex items-center gap-4">
                {/* Icon Container */}
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ backgroundColor: action.bg, color: action.accent }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                
                {/* Text Content */}
                <div className="text-left">
                  <p className="text-white font-semibold text-sm group-hover:text-white transition-colors">
                    {action.label}
                  </p>
                  <p className="text-[#c8cce0] text-xs mt-0.5">
                    {action.description}
                  </p>
                </div>
              </div>

              {/* Arrow Indicator */}
              <ChevronRight 
                className="w-5 h-5 text-[#c8cce0] transition-transform group-hover:translate-x-1 group-hover:text-white" 
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}