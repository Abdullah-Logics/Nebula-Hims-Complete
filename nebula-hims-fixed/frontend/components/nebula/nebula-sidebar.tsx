"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  BedDouble,
  Stethoscope,
  Activity,
  UserCog,
  Pill,
  LogOut,
  ClipboardList,
} from "lucide-react"

// Added roles array to the sidebar items
const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["Admin", "Doctor", "Nurse", "Receptionist", "Patient"] },
  { icon: Users, label: "Patients", href: "/patients", roles: ["Admin", "Doctor", "Nurse", "Receptionist"] },
  { icon: CalendarDays, label: "Appointments", href: "/appointments", roles: ["Admin", "Doctor", "Receptionist", "Patient"] },
  { icon: ClipboardList, label: "Admissions", href: "/admissions", roles: ["Admin", "Doctor", "Nurse"] },
  { icon: BedDouble, label: "Beds", href: "/beds", roles: ["Admin", "Nurse", "Receptionist"] },
  { icon: Stethoscope, label: "Consultations", href: "/consultations", roles: ["Admin", "Doctor", "Patient"] },
  { icon: Activity, label: "Vitals", href: "/vitals", roles: ["Admin", "Doctor", "Nurse"] },
  { icon: UserCog, label: "Employees", href: "/employees", roles: ["Admin"] },
  { icon: Pill, label: "Medicines & Pharmacy", href: "/medicines", roles: ["Admin", "Nurse"] },
]

export function NebulaSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Patient") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  const router = useRouter()

  // Filter allowed links
  const allowedLinks = navItems.filter((item) => item.roles.includes(role))

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[220px] flex-col border-r border-white/[0.07] bg-[#162040]">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center justify-center gap-3 px-6 py-6">
        <div className="flex items-end gap-1">
          <div className="h-4 w-2 rounded-sm bg-[#00ffdd]" style={{ boxShadow: "0 0 10px rgba(0, 255, 221, 0.5)" }} />
          <div className="h-6 w-2 rounded-sm bg-[#5ab4ff]" style={{ boxShadow: "0 0 10px rgba(90, 180, 255, 0.5)" }} />
          <div className="h-8 w-2 rounded-sm bg-[#b388ff]" style={{ boxShadow: "0 0 10px rgba(179, 136, 255, 0.5)" }} />
        </div>
        <span className="text-xl font-bold text-white">Nebula</span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {allowedLinks.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all ${
                isActive
                  ? "border-l-[3px] border-[#9b6dff] bg-gradient-to-r from-[rgba(155,109,255,0.20)] to-transparent font-bold text-white"
                  : "text-[#c8cce0] hover:bg-white/[0.06]"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-[#00ffdd] drop-shadow-[0_0_6px_rgba(0,255,221,0.8)]" : ""}`} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User Info + Logout */}
      <div className="border-t border-white/[0.07] p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
            {initials}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">{name}</p>
            <p className="text-xs text-[#00ffdd]">{role}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout()
            router.push("/login")
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#c8cce0] hover:bg-white/[0.06] hover:text-[#ff6b8a] transition-all"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}