"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  UserPlus,
  BedDouble,
  Stethoscope,
  Activity,
  UserCog,
  Pill,
  LogOut,
} from "lucide-react"
import { FloatingParticles } from "./floating-particles"
import { useAuth } from "@/context/auth-context"
import { ECGAnimation } from "./ecg-animation"

const navLinks = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Users, label: "Patients", href: "/patients" },
  { icon: CalendarDays, label: "Appointments", href: "/appointments" },
  { icon: UserPlus, label: "Admissions", href: "/admissions" },
  { icon: BedDouble, label: "Beds", href: "/beds" },
  { icon: Stethoscope, label: "Consultations", href: "/consultations" },
  { icon: Activity, label: "Vitals", href: "/vitals" },
  { icon: UserCog, label: "Employees", href: "/employees" },
  { icon: Pill, label: "Medicines", href: "/medicines" },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const { user, logout } = useAuth()
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Staff") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  const handleLogout = () => {
    logout()
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening"

  // ✅ UPDATED: Filter links so Doctors cannot see restricted modules, including Beds!
  const allowedLinks = navLinks.filter(link => {
    if (role === "Doctor") {
      return !["Employees", "Medicines", "Beds"].includes(link.label)
    }
    return true
  })

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-[#0f1e4a] flex flex-col z-50">
      <FloatingParticles />

      {/* Logo */}
      <div className="relative z-10 px-6 pt-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex items-end gap-1">
            <div className="w-2 h-4 rounded-sm" style={{ backgroundColor: "#00ffdd", boxShadow: "0 0 8px rgba(0, 255, 221, 0.5)" }} />
            <div className="w-2 h-6 rounded-sm" style={{ backgroundColor: "#5ab4ff", boxShadow: "0 0 8px rgba(90, 180, 255, 0.5)" }} />
            <div className="w-2 h-8 rounded-sm" style={{ backgroundColor: "#b388ff", boxShadow: "0 0 8px rgba(179, 136, 255, 0.5)" }} />
          </div>
          <span className="text-white font-bold text-xl">Nebula</span>
        </Link>
      </div>

      {/* Greeting */}
      <div className="relative z-10 px-6 pt-6 pb-4">
        <p className="text-[#c8cce0] text-sm">{greeting},</p>
        <h2 className="text-white font-bold text-lg">{name}</h2>
        <span className="inline-block mt-2 px-3 py-1 text-xs font-medium text-white rounded-full" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
          {role}
        </span>
      </div>

      {/* Nav Links */}
      <nav className="relative z-10 flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {allowedLinks.map((link) => {
            const Icon = link.icon
            const isActive = pathname === link.href
            return (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    isActive
                      ? "border-l-[3px] border-[#9b6dff] text-white font-bold"
                      : "text-[#c8cce0] hover:bg-white/10 hover:text-white"
                  }`}
                  style={isActive ? { background: "linear-gradient(to right, rgba(155,109,255,0.2), transparent)" } : {}}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#00ffdd] drop-shadow-[0_0_6px_rgba(0,255,221,0.8)]" : ""}`} />
                  <span>{link.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* ECG */}
      <div className="relative z-10">
        <ECGAnimation />
      </div>

      {/* Logout */}
      <div className="relative z-10 px-3 pb-4">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[#c8cce0] hover:bg-white/10 hover:text-white text-sm transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}