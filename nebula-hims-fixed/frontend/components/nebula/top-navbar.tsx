"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, Bell, LogOut } from "lucide-react"

export function TopNavbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Staff") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#00ffdd]/20 bg-[#162040] px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-[#c8cce0]">Nebula</span>
        <span className="text-[#c8cce0]">/</span>
        <span className="font-bold text-white">Medicines & Pharmacy</span>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c8cce0]" />
          <input
            type="text"
            placeholder="Search..."
            className="h-9 w-64 rounded-lg border border-[#00ffdd]/20 bg-white/[0.08] pl-9 pr-4 text-sm text-white placeholder:text-[#c8cce0] focus:border-[#00ffdd]/50 focus:outline-none"
          />
        </div>

        {/* Notification Bell */}
        <button className="relative rounded-lg p-2 text-white transition-colors hover:bg-white/[0.06]">
          <Bell className="h-5 w-5" />
        </button>

        {/* User Avatar */}
        <div className="flex items-center gap-3 border-l border-white/10 pl-4">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
            }}
          >
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">{name}</p>
            <p className="text-xs text-[#00ffdd]">{role}</p>
          </div>
          
          {/* Logout Button */}
          <button 
            onClick={() => {
              logout()
              router.push("/login")
            }} 
            className="ml-2 rounded-lg p-2 text-red-400 transition-colors hover:bg-red-400/10"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  )
}