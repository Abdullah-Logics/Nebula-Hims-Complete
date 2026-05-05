"use client"

import { useAuth } from "@/context/auth-context"
import { Search, Bell, Menu } from "lucide-react"

export function TopNavbar() {
  const { user } = useAuth()
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <header 
      className="h-16 flex items-center justify-between px-6 lg:px-8 z-30 relative"
      style={{ 
        backgroundColor: "rgba(15, 30, 74, 0.6)", 
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(12px)"
      }}
    >
      <div className="flex items-center gap-4">
        {/* Mobile Menu Button - Only shows on small screens */}
        <button className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-white hidden sm:block">Dashboard</h1>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4 lg:gap-6">
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]" />
          <input
            type="text"
            placeholder="Search patients, appointments..."
            className="w-64 lg:w-72 pl-10 pr-4 py-2 rounded-xl text-sm text-white placeholder:text-[#c8cce0] focus:outline-none transition-all"
            style={{ 
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(0, 255, 221, 0.2)"
            }}
          />
        </div>

        {/* Notification Bell */}
        <button className="relative p-2 hover:bg-white/10 rounded-xl transition-colors">
          <Bell className="w-5 h-5 text-white" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#ff6b8a] rounded-full border border-[#0f1e4a]"></span>
        </button>

        {/* User Avatar */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[#9b6dff]/20"
          style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
        >
          {initials}
        </div>
      </div>
    </header>
  )
}