"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { LayoutDashboard, Calendar, FileText, Activity, CreditCard, Settings, LogOut } from "lucide-react"

import { useAuth } from "@/hooks/use-auth"

const sidebarLinks = [
  { name: "Dashboard", href: "/patient-dashboard?tab=overview", tabValue: "overview", icon: LayoutDashboard },
  { name: "Appointments", href: "/patient-dashboard?tab=appointments", tabValue: "appointments", icon: Calendar },
  { name: "Prescriptions", href: "/patient-dashboard?tab=prescriptions", tabValue: "prescriptions", icon: FileText },
  { name: "Vitals History", href: "/patient-dashboard?tab=vitals", tabValue: "vitals", icon: Activity },
  { name: "Billing", href: "/patient-dashboard?tab=billing", tabValue: "billing", icon: CreditCard },
]

function SidebarContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { logout } = useAuth()

  // Default to overview if no tab is specified
  const currentTab = searchParams.get("tab") || "overview"

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-[260px] bg-[#0f1e4a] border-r border-white/10 flex flex-col z-50">
      <div className="h-[72px] flex items-center px-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}>
            <span className="text-white font-bold text-lg">N</span>
          </div>
          <span className="text-white font-bold text-xl tracking-wide">Nebula Patient</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
        <div className="mb-4 px-2 text-xs font-semibold text-[#c8cce0] uppercase tracking-wider">
          Portal Menu
        </div>
        
        {sidebarLinks.map((link) => {
          const isActive = currentTab === link.tabValue
          const Icon = link.icon

          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? "bg-white/10 text-[#00ffdd]" 
                  : "text-[#c8cce0] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{link.name}</span>
            </Link>
          )
        })}
      </div>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link href="/patient-dashboard?tab=settings" className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${currentTab === 'settings' ? 'bg-white/10 text-[#00ffdd]' : 'text-[#c8cce0] hover:bg-white/5 hover:text-white'}`}>
          <Settings className="w-5 h-5" />
          <span className="font-medium text-sm">Settings</span>
        </Link>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#ff6b8a] hover:bg-[#ff6b8a]/10 transition-all duration-200">
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  )
}

// Wrap in Suspense to prevent Next.js build errors when using useSearchParams
export function Sidebar() {
  return (
    <Suspense fallback={<div className="w-[260px] bg-[#0f1e4a] fixed inset-y-0 border-r border-white/10" />}>
      <SidebarContent />
    </Suspense>
  )
}