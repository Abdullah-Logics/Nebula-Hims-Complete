"use client"

import {
  Activity,
  Brain,
  Building2,
  ChevronRight,
  Heart,
  Stethoscope,
  Users,
  Zap,
  Baby,
  ScanLine,
} from "lucide-react"
import type { Employee } from "./employees-table"

export interface Department {
  id: string
  name: string
  description: string
  staffCount: number
  accentColor: string
  icon: React.ReactNode
}

// Icon map — keys are department names as stored in DB
const departmentIcons: Record<string, React.ReactNode> = {
  Cardiology: <Heart className="h-5 w-5" />,
  Neurology: <Brain className="h-5 w-5" />,
  "General Ward": <Activity className="h-5 w-5" />,
  Orthopedics: <Stethoscope className="h-5 w-5" />,
  Pediatrics: <Baby className="h-5 w-5" />,
  Radiology: <ScanLine className="h-5 w-5" />,
  Emergency: <Zap className="h-5 w-5" />,
  Administration: <Building2 className="h-5 w-5" />,
}

// Color map — same keys
const departmentColors: Record<string, string> = {
  Cardiology: "#00ffdd",
  Neurology: "#b388ff",
  "General Ward": "#00e676",
  Orthopedics: "#ffab40",
  Pediatrics: "#ff6b9d",
  Radiology: "#5ab4ff",
  Emergency: "#ff6b8a",
  Administration: "#9ca3af",
}

// Fallback palette so any department not in the map still gets a distinct colour
const FALLBACK_COLORS = [
  "#e879f9", "#38bdf8", "#fb923c", "#a3e635", "#f472b6",
  "#34d399", "#818cf8", "#fbbf24",
]
let _fallbackIndex = 0
const dynamicColorCache: Record<string, string> = {}

function getColor(name: string): string {
  if (departmentColors[name]) return departmentColors[name]
  if (dynamicColorCache[name]) return dynamicColorCache[name]
  const color = FALLBACK_COLORS[_fallbackIndex % FALLBACK_COLORS.length]
  _fallbackIndex++
  dynamicColorCache[name] = color
  return color
}

function getIcon(name: string): React.ReactNode {
  return departmentIcons[name] ?? <Users className="h-5 w-5" />
}

interface DepartmentsPanelProps {
  departments: Department[]
  employees: Employee[]
  selectedDepartment: Department | null
  onSelectDepartment: (department: Department | null) => void
  onFilterByDepartment: (departmentName: string) => void
}

export function DepartmentsPanel({
  departments,
  employees,
  selectedDepartment,
  onSelectDepartment,
  onFilterByDepartment,
}: DepartmentsPanelProps) {
  // Derive live staff counts from the employees array — never trust stale prop
  const getDepartmentEmployees = (deptName: string) =>
    employees.filter((emp) => emp.department === deptName)

  const roleColors: Record<string, { bg: string; text: string }> = {
    Doctor:       { bg: "rgba(0, 255, 221, 0.15)",   text: "#00ffdd" },
    Nurse:        { bg: "rgba(179, 136, 255, 0.15)", text: "#b388ff" },
    Admin:        { bg: "rgba(255, 171, 64, 0.15)",  text: "#ffab40" },
    Receptionist: { bg: "rgba(90, 180, 255, 0.15)",  text: "#5ab4ff" },
    Technician:   { bg: "rgba(0, 230, 118, 0.15)",   text: "#00e676" },
  }

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.10)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <h2 className="text-lg font-bold text-white">Departments</h2>
        <span
          className="rounded-full px-3 py-1 text-xs font-medium"
          style={{ backgroundColor: "rgba(0, 255, 221, 0.15)", color: "#00ffdd" }}
        >
          {departments.length} Total
        </span>
      </div>

      {/* Department List */}
      <div className="flex-1 space-y-2 overflow-auto p-4">
        {departments.map((dept) => {
          const isSelected = selectedDepartment?.id === dept.id
          // Always compute colour/icon dynamically from dept.name
          const color = getColor(dept.name)
          const icon = getIcon(dept.name)
          // Live staff count from employees prop, not the (possibly stale) dept.staffCount
          const liveCount = getDepartmentEmployees(dept.name).length

          return (
            <button
              key={dept.id}
              onClick={() => onSelectDepartment(isSelected ? null : dept)}
              className="relative w-full text-left transition-all"
              style={{
                backgroundColor: isSelected
                  ? "rgba(155, 109, 255, 0.15)"
                  : "rgba(255, 255, 255, 0.04)",
                border: isSelected
                  ? "1px solid rgba(155, 109, 255, 0.30)"
                  : "1px solid rgba(255, 255, 255, 0.07)",
                borderRadius: "12px",
                padding: "14px 16px",
              }}
            >
              {isSelected && (
                <div
                  className="absolute left-0 top-0 h-full w-[3px] rounded-l-xl"
                  style={{ backgroundColor: "#9b6dff" }}
                />
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${color}20`, color }}
                  >
                    {icon}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{dept.name}</p>
                    <p className="text-xs text-white/50">{dept.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: `${color}20`, color }}
                  >
                    {liveCount} staff
                  </span>
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </div>
              </div>
            </button>
          )
        })}

        {/* Expanded detail for selected department */}
        {selectedDepartment && (() => {
          const deptEmployees = getDepartmentEmployees(selectedDepartment.name)
          return (
            <div
              className="mt-3 rounded-xl p-4"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.07)",
              }}
            >
              <h3 className="text-lg font-bold text-white">{selectedDepartment.name}</h3>
              <p className="mt-1 text-sm text-white/60">{selectedDepartment.description}</p>

              {/* Live role breakdown */}
              {(() => {
                const roleCounts: Record<string, number> = {}
                deptEmployees.forEach((e) => {
                  roleCounts[e.role] = (roleCounts[e.role] ?? 0) + 1
                })
                const entries = Object.entries(roleCounts)
                return entries.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {entries.map(([role, count]) => {
                      const rc = roleColors[role] ?? { bg: "rgba(255,255,255,0.1)", text: "#fff" }
                      return (
                        <span
                          key={role}
                          className="rounded-full px-2 py-0.5 text-xs"
                          style={{ backgroundColor: rc.bg, color: rc.text }}
                        >
                          {count} {role}{count !== 1 ? "s" : ""}
                        </span>
                      )
                    })}
                  </div>
                ) : null
              })()}

              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
                  Staff Members
                </p>
                {deptEmployees.slice(0, 4).map((emp) => {
                  const colors = roleColors[emp.role] ?? { bg: "rgba(255,255,255,0.1)", text: "#fff" }
                  return (
                    <div
                      key={emp.id}
                      className="flex items-center gap-3 rounded-lg p-2"
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}
                    >
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)" }}
                      >
                        {emp.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                      </div>
                      <span className="flex-1 text-sm text-white">{emp.name}</span>
                      <span
                        className="rounded-full px-2 py-0.5 text-xs"
                        style={{ backgroundColor: colors.bg, color: colors.text }}
                      >
                        {emp.role}
                      </span>
                    </div>
                  )
                })}

                {deptEmployees.length > 4 && (
                  <p className="pl-2 text-xs text-white/40">
                    +{deptEmployees.length - 4} more staff member{deptEmployees.length - 4 !== 1 ? "s" : ""}
                  </p>
                )}

                {deptEmployees.length === 0 && (
                  <p className="text-xs text-white/40 italic">No staff assigned yet.</p>
                )}
              </div>

              <button
                onClick={() => onFilterByDepartment(selectedDepartment.name)}
                className="mt-4 text-sm font-medium transition-colors hover:underline"
                style={{ color: "#00ffdd" }}
              >
                View All in Table →
              </button>
            </div>
          )
        })()}
      </div>
    </div>
  )
}