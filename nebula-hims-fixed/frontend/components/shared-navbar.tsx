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

export function SharedNavbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Patient") as string // Fallback to Patient to be safe
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  const router = useRouter()

  // Centralized, scalable link filtering
  const allowedLinks = navLinks.filter((link) => link.roles.includes(role))

  return (
    <nav
      className="sticky top-0 z-50 w-full px-6 py-3 flex items-center justify-between"
      style={{
        backgroundColor: "#162040",
        borderBottom: "1px solid rgba(0, 255, 221, 0.2)",
      }}
    >
      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="flex items-end gap-0.5">
          <div className="h-4 w-1.5 rounded-sm" style={{ backgroundColor: "#00ffdd", boxShadow: "0 0 8px rgba(0, 255, 221, 0.5)" }} />
          <div className="h-5 w-1.5 rounded-sm" style={{ backgroundColor: "#5ab4ff", boxShadow: "0 0 8px rgba(90, 180, 255, 0.5)" }} />
          <div className="h-6 w-1.5 rounded-sm" style={{ backgroundColor: "#b388ff", boxShadow: "0 0 8px rgba(179, 136, 255, 0.5)" }} />
        </div>
        <span className="text-lg font-bold text-white">Nebula</span>
      </Link>

      {/* Navigation Links */}
      <div className="hidden items-center gap-1 lg:flex">
        {allowedLinks.map((link) => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.label}
              href={link.href}
              className={`px-3 py-1.5 text-sm transition-colors relative ${
                isActive ? "font-bold text-white" : "text-[#c8cce0] hover:text-white"
              }`}
            >
              {link.label}
              {isActive && (
                <span
                  className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(to right, #9b6dff, #00ffdd)" }}
                />
              )}
            </Link>
          )
        })}
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        <div
          className="hidden items-center gap-2 rounded-lg px-3 py-1.5 md:flex"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(0, 255, 221, 0.3)",
          }}
        >
          <Search className="h-4 w-4 text-[#00ffdd]" />
          <input
            type="text"
            placeholder="Search..."
            className="w-40 bg-transparent text-sm text-white placeholder:text-[#c8cce0] focus:outline-none"
          />
        </div>

        <button className="relative p-1">
          <Bell className="h-5 w-5 text-white" />
        </button>

        <div className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
          >
            {initials}
          </div>
          <div className="hidden flex-col md:flex">
            <span className="text-sm font-medium text-white">{name}</span>
            <span className="text-xs" style={{ color: "#00ffdd" }}>{role}</span>
          </div>
          
          {/* Logout Button Added Here */}
          <button 
            onClick={() => {
              logout();
              router.push("/login"); // Optional: Force redirect on logout if your context doesn't handle it
            }} 
            className="ml-2 rounded-lg p-2 text-red-400 transition-colors hover:bg-red-400/10 md:flex"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  )
}