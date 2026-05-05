"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, Search, LogOut } from "lucide-react"

// Define allowed roles for each route to implement RBAC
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
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Patient") as string // Default fallback role
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  // Filter the navigation links based on the current user's role
  const allowedLinks = navLinks.filter((link) => link.roles.includes(role))

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-[#00ffdd]/20 bg-[#162040] px-6">
      <Link href="/dashboard" className="flex items-center gap-3">
        <div className="flex items-end gap-1">
          <div className="h-4 w-2 rounded-sm bg-[#00ffdd]" style={{ boxShadow: "0 0 8px rgba(0, 255, 221, 0.5)" }} />
          <div className="h-5 w-2 rounded-sm bg-[#5ab4ff]" style={{ boxShadow: "0 0 8px rgba(90, 180, 255, 0.5)" }} />
          <div className="h-6 w-2 rounded-sm bg-[#b388ff]" style={{ boxShadow: "0 0 8px rgba(179, 136, 255, 0.5)" }} />
        </div>
        <span className="text-xl font-bold text-white">Nebula</span>
      </Link>

      <div className="flex items-center gap-1">
        {allowedLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`relative px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "font-bold text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-gradient-to-r after:from-[#9b6dff] after:to-[#00ffdd]"
                  : "text-[#c8cce0] hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00ffdd]/60" />
          <input type="text" placeholder="Search..." className="h-9 w-48 rounded-lg border border-[#00ffdd]/20 bg-white/[0.08] pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:border-[#00ffdd]/40 focus:outline-none" />
        </div>
        
        <button className="relative text-white transition-colors hover:text-[#00ffdd]">
          <Bell className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 border-l border-white/10 pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
            {initials}
          </div>
          <div>
            <div className="text-sm font-medium text-white">{name}</div>
            <div className="text-xs text-[#00ffdd]">{role}</div>
          </div>
          
          <button 
            onClick={logout} 
            className="ml-2 rounded-lg p-2 text-red-400 transition-colors hover:bg-red-400/10"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}