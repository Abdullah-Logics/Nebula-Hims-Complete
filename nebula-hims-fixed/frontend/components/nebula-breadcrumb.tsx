"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ChevronRight } from "lucide-react"

const breadcrumbs = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Patients", href: "/patients" },
  { label: "Patient Detail", href: "/patients/detail", active: true },
]

export function NebulaBreadcrumb() {
  const router = useRouter()
  return (
    <div className="w-full px-8 py-4 flex items-center justify-between">
      <button
        onClick={() => router.push("/patients")}
        className="flex items-center gap-2 text-[#00ffdd] hover:text-[#5ab4ff] transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Patients</span>
      </button>
      <div className="flex items-center gap-2">
        {breadcrumbs.map((crumb, index) => (
          <div key={crumb.label} className="flex items-center gap-2">
            <Link
              href={crumb.href}
              className={`text-sm transition-colors ${crumb.active ? "text-white font-bold" : "text-[#c8cce0] hover:text-white"}`}
            >
              {crumb.label}
            </Link>
            {index < breadcrumbs.length - 1 && <ChevronRight className="w-4 h-4 text-[#00ffdd]" />}
          </div>
        ))}
      </div>
    </div>
  )
}
