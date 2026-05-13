"use client"

import { useAuth } from "@/context/auth-context"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search, Bell, LogOut, Menu } from "lucide-react"

export function Navbar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const router = useRouter()
  
  const name = (user?.EmployeeName || user?.PatientName || "User") as string
  const role = (user?.Role || "Staff") as string
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <nav
      className="w-full px-4 sm:px-6 py-3 flex items-center justify-between"
      style={{ backgroundColor: "#162040", borderBottom: "1px solid rgba(0, 255, 221, 0.2)" }}
    >
      {/* Left side: Logo & Mobile Menu */}
      <div className="flex items-center gap-4">
        <button className="lg:hidden text-[#c8cce0] hover:text-white transition-colors">
          <Menu className="w-6 h-6" />
        </button>
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex items-end gap-0.5">
            <div className="w-1.5 h-3 bg-[#00ffdd] rounded-sm" />
            <div className="w-1.5 h-4 bg-[#5ab4ff] rounded-sm" />
            <div className="w-1.5 h-5 bg-[#b388ff] rounded-sm" />
          </div>
          <span className="text-white font-bold text-lg hidden sm:block">Nebula</span>
        </Link>
      </div>

      {/* Center Links - Hidden on small screens */}
      <div className="hidden lg:flex items-center gap-1 mx-4">
        {/* ... Keep your existing navLinks mapping here if it exists in your file ... */}
        <span className="text-[#c8cce0] text-sm font-medium capitalize">
          {pathname.split('/').filter(Boolean).pop() || 'Dashboard'}
        </span>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Search - Shrinks on mobile */}
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00ffdd]/60" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder:text-white/50 outline-none w-32 md:w-48 lg:w-64 transition-all"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(0, 255, 221, 0.2)" }}
          />
        </div>
        
        <button className="relative text-white hover:text-[#00ffdd] transition-colors p-2">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
            {initials}
          </div>
          <span className="text-white text-sm font-medium hidden md:block truncate max-w-[100px] lg:max-w-none">{name}</span>
          
          <button 
            onClick={() => {
              logout()
              router.push("/login")
            }} 
            className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>
    </nav>
  )
}