"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Search } from "lucide-react"

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Patients", href: "/patients" },
  { label: "Appointments", href: "/appointments" },
  { label: "Admissions", href: "/admissions" },
  { label: "Beds", href: "/beds" },
  { label: "Consultations", href: "/consultations" },
  { label: "Vitals", href: "/vitals" },
  { label: "Employees", href: "/employees" },
  { label: "Medicines", href: "/medicines" },
]

export function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Staff") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <nav
      className="w-full px-6 py-3 flex items-center justify-between"
      style={{ backgroundColor: "#162040", borderBottom: "1px solid rgba(0, 255, 221, 0.2)" }}
    >
      <Link href="/dashboard" className="flex items-center gap-3">
        <div className="flex items-end gap-1">
          <div className="w-2 h-4 rounded-sm" style={{ backgroundColor: "#00ffdd", boxShadow: "0 0 8px rgba(0, 255, 221, 0.5)" }} />
          <div className="w-2 h-6 rounded-sm" style={{ backgroundColor: "#5ab4ff", boxShadow: "0 0 8px rgba(90, 180, 255, 0.5)" }} />
          <div className="w-2 h-8 rounded-sm" style={{ backgroundColor: "#b388ff", boxShadow: "0 0 8px rgba(179, 136, 255, 0.5)" }} />
        </div>
        <span className="text-white font-bold text-xl">Nebula</span>
      </Link>

      <div className="flex items-center gap-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`relative px-3 py-2 text-sm transition-colors ${
                isActive ? "font-bold text-white" : "text-[#c8cce0] hover:text-white"
              }`}
            >
              {link.label}
              {isActive && (
                <div
                  className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(90deg, #9b6dff, #00ffdd)" }}
                />
              )}
            </Link>
          )
        })}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(0, 255, 221, 0.2)" }}>
          <Search className="w-4 h-4 text-[#00ffdd]" />
          <input type="text" placeholder="Search..." className="bg-transparent text-white placeholder-[#c8cce0] outline-none text-sm w-32" />
        </div>
        <button className="relative p-2">
          <Bell className="w-5 h-5 text-white" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>{initials}</div>
          <div className="flex flex-col">
            <span className="text-white text-sm">{name}</span>
            <span className="text-[#00ffdd] text-xs">{role}</span>
          </div>
        </div>
      </div>
    </nav>
  )
}
