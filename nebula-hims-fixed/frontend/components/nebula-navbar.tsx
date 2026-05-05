"use client"

import { useAuth } from "@/context/auth-context"
import { Bell, Search, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

// Define allowed roles for each route (Doctor is excluded from Employees and Medicines)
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

export function NebulaNavbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Patient") as string // Fallback to safe role
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  // Centralized, scalable link filtering
  const allowedLinks = navLinks.filter((link) => link.roles.includes(role))

  return (
    <nav className="w-full px-8 py-4 flex items-center justify-between bg-transparent relative z-50">
      {/* Navigation Links */}
      <div className="hidden items-center gap-2 lg:flex bg-white/[0.03] border border-white/10 rounded-2xl p-1.5 backdrop-blur-md">
        {allowedLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                isActive
                  ? "bg-white/10 text-white shadow-lg"
                  : "text-[#c8cce0] hover:text-white hover:bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </div>

      {/* Right Side Controls */}
      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-xl px-3 py-2 bg-white/[0.03] border border-white/10 backdrop-blur-md md:flex">
          <Search className="h-4 w-4 text-[#00ffdd]" />
          <input
            type="text"
            placeholder="Quick search..."
            className="w-40 bg-transparent text-sm text-white placeholder:text-[#c8cce0] focus:outline-none"
          />
        </div>

        <button className="relative p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white hover:bg-white/10 transition-colors backdrop-blur-md">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#ff6b8a] rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-2">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="text-sm font-bold text-white">{name}</span>
            <span className="text-xs text-[#00ffdd]">{role}</span>
          </div>
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg"
            style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
          >
            {initials}
          </div>
          
          {/* Logout Button */}
          <button 
            onClick={() => {
              logout()
              router.push("/login")
            }} 
            className="ml-1 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-red-400 hover:bg-red-400/10 transition-colors backdrop-blur-md"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}