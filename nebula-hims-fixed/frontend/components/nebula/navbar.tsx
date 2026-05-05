"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search, Bell, LogOut } from "lucide-react"

// Define allowed roles for each route
const navLinks = [
  { label: "Dashboard", href: "/dashboard", roles: ["Admin", "Doctor", "Nurse", "Receptionist", "Patient"] },
  { label: "Patients", href: "/patients", roles: ["Admin", "Doctor", "Nurse", "Receptionist"] },
  { label: "Appointments", href: "/appointments", roles: ["Admin", "Doctor", "Receptionist", "Patient"] },
  { label: "Admissions", href: "/admissions", roles: ["Admin", "Doctor", "Nurse"] },
  { label: "Beds", href: "/beds", roles: ["Admin", "Nurse", "Receptionist"] },
  { label: "Consultations", href: "/consultations", roles: ["Admin", "Doctor", "Patient"] },
  { label: "Vitals", href: "/vitals", roles: ["Admin", "Doctor", "Nurse"] },
  { label: "Employees", href: "/employees", roles: ["Admin"] },
  { label: "Medicines", href: "/medicines", roles: ["Admin", "Nurse"] },
]

export function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Patient") as string 
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  const allowedLinks = navLinks.filter((link) => link.roles.includes(role))

  return (
    <nav className="w-full h-16 bg-[#162040] border-b border-[#00ffdd]/20 flex items-center justify-between px-6 relative z-50">
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-3">
        <div className="flex items-end gap-1 h-7">
          <div className="w-2 h-3 rounded-sm" style={{ backgroundColor: "#00ffdd", boxShadow: "0 0 8px rgba(0, 255, 221, 0.5)" }} />
          <div className="w-2 h-5 rounded-sm" style={{ backgroundColor: "#5ab4ff", boxShadow: "0 0 8px rgba(90, 180, 255, 0.5)" }} />
          <div className="w-2 h-7 rounded-sm" style={{ backgroundColor: "#b388ff", boxShadow: "0 0 8px rgba(179, 136, 255, 0.5)" }} />
        </div>
        <span className="text-white font-bold text-xl">Nebula</span>
      </Link>

      {/* Navigation Links */}
      <div className="flex items-center gap-1">
        {allowedLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`px-3 py-2 text-sm transition-colors relative ${
                isActive ? "text-white font-bold" : "text-[#c8cce0] hover:text-white"
              }`}
            >
              {link.label}
              {isActive && (
                <div
                  className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(to right, #9b6dff, #00ffdd)" }}
                />
              )}
            </Link>
          )
        })}
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]/60" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder:text-white/50 outline-none w-48"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(0, 255, 221, 0.2)" }}
          />
        </div>
        <button className="relative text-white hover:text-[#00ffdd] transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>{initials}</div>
          <span className="text-white text-sm font-medium">{name}</span>
          
          <button 
            onClick={() => {
              logout()
              router.push("/login")
            }} 
            className="ml-2 p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}