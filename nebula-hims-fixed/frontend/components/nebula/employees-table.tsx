"use client"

import { ChevronLeft, ChevronRight, Pencil, Search, Trash2 } from "lucide-react"
import { useState } from "react"

export interface Employee {
  id: string
  name: string
  role: "Doctor" | "Nurse" | "Admin" | "Receptionist" | "Technician"
  department: string
  contact: string
  cnic: string
}

const roleColors: Record<string, { bg: string; text: string }> = {
  Doctor: { bg: "rgba(0, 255, 221, 0.15)", text: "#00ffdd" },
  Nurse: { bg: "rgba(179, 136, 255, 0.15)", text: "#b388ff" },
  Admin: { bg: "rgba(255, 171, 64, 0.15)", text: "#ffab40" },
  Receptionist: { bg: "rgba(90, 180, 255, 0.15)", text: "#5ab4ff" },
  Technician: { bg: "rgba(0, 230, 118, 0.15)", text: "#00e676" },
}

interface EmployeesTableProps {
  employees: Employee[]
  selectedEmployee: Employee | null
  onSelectEmployee: (employee: Employee) => void
  onEditEmployee: (employee: Employee) => void
  onDeleteEmployee: (employee: Employee) => void
  departmentFilter: string | null
  onClearFilter: () => void
}

export function EmployeesTable({
  employees,
  selectedEmployee,
  onSelectEmployee,
  onEditEmployee,
  onDeleteEmployee,
  departmentFilter,
  onClearFilter,
}: EmployeesTableProps) {
  const [roleFilter, setRoleFilter] = useState<string>("All Roles")
  const [searchQuery, setSearchQuery] = useState("")
  
  // ✅ ADDED DYNAMIC PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  const filteredEmployees = employees.filter((emp) => {
    const matchesRole = roleFilter === "All Roles" || emp.role === roleFilter
    const matchesDept = !departmentFilter || emp.department === departmentFilter
    const matchesSearch =
      !searchQuery ||
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.department.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesRole && matchesDept && matchesSearch
  })

  // ✅ DYNAMIC MATH: Slice the array to only show the current page
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / itemsPerPage))
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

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
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-white">All Employees</h2>
          {departmentFilter && (
            <button
              onClick={onClearFilter}
              className="rounded-full px-3 py-1 text-xs"
              style={{
                backgroundColor: "rgba(155, 109, 255, 0.2)",
                color: "#b388ff",
              }}
            >
              {departmentFilter} ✕
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}
            className="rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
            }}
          >
            <option value="All Roles">All Roles</option>
            <option value="Doctor">Doctor</option>
            <option value="Nurse">Nurse</option>
            <option value="Admin">Admin</option>
            <option value="Receptionist">Receptionist</option>
          </select>
          <div
            className="flex items-center gap-2 rounded-lg px-3 py-2"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
            }}
          >
            <Search className="h-4 w-4" style={{ color: "#00ffdd" }} />
            <input
              type="text"
              placeholder="Search by name, role, department..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-56 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: "rgba(255, 255, 255, 0.10)" }}>
              {["Employee ID", "Name", "Role", "Department", "Contact", "CNIC", "Actions"].map(
                (header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "#00ffdd" }}
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {/* ✅ RENDERING ONLY PAGINATED EMPLOYEES */}
            {paginatedEmployees.map((employee) => {
              const isSelected = selectedEmployee?.id === employee.id
              const colors = roleColors[employee.role] || roleColors["Admin"]

              return (
                <tr
                  key={employee.id}
                  onClick={() => onSelectEmployee(employee)}
                  className="cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? "rgba(155, 109, 255, 0.15)"
                      : "transparent",
                    borderLeft: isSelected ? "3px solid #9b6dff" : "3px solid transparent",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.06)"
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = "transparent"
                    }
                  }}
                >
                  <td className="px-4 py-3 text-sm text-white/80">{employee.id}</td>
                  <td className="px-4 py-3 text-sm font-medium text-white">{employee.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-medium"
                      style={{ backgroundColor: colors.bg, color: colors.text }}
                    >
                      {employee.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-white/80">{employee.department}</td>
                  <td className="px-4 py-3 text-sm text-white/80">{employee.contact}</td>
                  <td className="px-4 py-3 text-sm text-white/80">{employee.cnic}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onEditEmployee(employee)
                        }}
                        className="rounded-lg p-2 transition-colors hover:bg-white/10"
                        title="Edit Employee"
                      >
                        <Pencil className="h-4 w-4" style={{ color: "#fbbf24" }} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onDeleteEmployee(employee)
                        }}
                        className="rounded-lg p-2 transition-colors hover:bg-white/10"
                        title="Delete Employee"
                      >
                        <Trash2 className="h-4 w-4" style={{ color: "#ff6b8a" }} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ✅ FULLY DYNAMIC PAGINATION CONTROLS */}
      <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
        <p className="text-sm text-white/60">
          Showing {paginatedEmployees.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-{Math.min(currentPage * itemsPerPage, filteredEmployees.length)} of {filteredEmployees.length} employees
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/10 disabled:opacity-50"
            style={{ border: "1px solid rgba(255, 255, 255, 0.15)" }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                background:
                  page === currentPage ? "linear-gradient(135deg, #9b6dff, #00ffdd)" : "transparent",
                color: page === currentPage ? "#0f1e4a" : "white",
                border: page === currentPage ? "none" : "1px solid rgba(255, 255, 255, 0.15)",
              }}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/10 disabled:opacity-50"
            style={{ border: "1px solid rgba(255, 255, 255, 0.15)" }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}