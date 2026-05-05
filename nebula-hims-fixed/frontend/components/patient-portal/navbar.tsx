"use client"

import { useAuth } from "@/context/auth-context"
import { Bell, Search, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

export function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const name = (user?.PatientName || user?.EmployeeName || "User") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <header className="h-16 bg-white border-b border-[#e8eaf0] shadow-sm flex items-center justify-between px-8">
      {/* Page Title */}
      <h1 className="text-[#0f1e4a] font-bold text-xl">My Dashboard</h1>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search your records..."
            className="w-64 h-10 pl-10 pr-4 rounded-full bg-gray-100 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-[#9b6dff]/30 transition-all"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
          <Bell className="w-5 h-5 text-[#0f1e4a]" />
        </button>

        <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
          {/* Avatar */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
            style={{
              background: "linear-gradient(135deg, #9b6dff 0%, #00ffdd 100%)",
            }}
            title={name}
          >
            {initials}
          </div>

          {/* Logout Button */}
          <button
            onClick={() => {
              logout()
              router.push("/login")
            }}
            className="p-2 ml-1 text-red-500 hover:bg-red-50 rounded-full transition-colors flex items-center justify-center"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}