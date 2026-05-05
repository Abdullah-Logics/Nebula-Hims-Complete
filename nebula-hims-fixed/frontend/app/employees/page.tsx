"use client"

import { Building2, UserPlus } from "lucide-react"
import { useEffect, useState } from "react"
import { DepartmentsPanel, type Department } from "@/components/nebula/departments-panel"
import { EcgDecoration } from "@/components/nebula/ecg-decoration"
import { EmployeesTable, type Employee } from "@/components/nebula/employees-table"
import { FloatingParticles } from "@/components/nebula/floating-particles"
import {
  DeleteEmployeeModal,
  DepartmentModal,
  EmployeeModal,
} from "@/components/nebula/emp-modals"
import { Navbar } from "@/components/nebula/navbar"
import { StatCards } from "@/components/nebula/stat-cards"
import api from "@/lib/api"

// Backend shapes
interface ApiEmployee {
  EmployeeID: number
  EmployeeName: string
  Role: string
  DepartmentName?: string
  ContactNo?: string
  CNIC?: string
}

interface ApiDepartment {
  DepartmentID: number
  DepartmentName: string
  Description?: string
}

const DEPT_COLORS = [
  "#00ffdd", "#b388ff", "#00e676", "#ffab40",
  "#ff6b9d", "#5ab4ff", "#ff6b8a", "#9ca3af",
]

export default function EmployeesDepartmentsPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)

  // Selection states
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
  const [departmentFilter, setDepartmentFilter] = useState<string | null>(null)

  // Modal states
  const [showAddEmployee, setShowAddEmployee] = useState(false)
  const [showEditEmployee, setShowEditEmployee] = useState(false)
  const [showDeleteEmployee, setShowDeleteEmployee] = useState(false)
  const [showAddDepartment, setShowAddDepartment] = useState(false)
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null)
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null)

  // Fetch employees and departments
  useEffect(() => {
    async function fetchData() {
      try {
        const [empsData, deptsData] = await Promise.allSettled([
          api.employees.getAll(),
          api.departments.getAll(),
        ])

        if (empsData.status === "fulfilled") {
          const mapped = (empsData.value as ApiEmployee[]).map((e) => ({
            id: `EMP${e.EmployeeID}`,
            name: e.EmployeeName,
            role: (e.Role as Employee["role"]) ?? "Admin",
            department: e.DepartmentName ?? "—",
            contact: e.ContactNo ?? "—",
            cnic: e.CNIC ?? "—",
          }))
          setEmployees(mapped)
        }

        if (deptsData.status === "fulfilled") {
          const mapped = (deptsData.value as ApiDepartment[]).map((d, i) => ({
            id: `DEPT${d.DepartmentID}`,
            name: d.DepartmentName,
            description: d.Description ?? "",
            staffCount: 0,
            accentColor: DEPT_COLORS[i % DEPT_COLORS.length],
            icon: null,
          }))
          setDepartments(mapped)
        }
      } catch {
        // leave empty
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleEditEmployee = (employee: Employee) => {
    setEmployeeToEdit(employee)
    setShowEditEmployee(true)
  }

  const handleDeleteEmployee = (employee: Employee) => {
    setEmployeeToDelete(employee)
    setShowDeleteEmployee(true)
  }

  const handleConfirmDelete = async () => {
    if (!employeeToDelete) return
    try {
      const numId = parseInt(employeeToDelete.id.replace("EMP", ""))
      await api.employees.delete(numId)
      setEmployees(employees.filter((e) => e.id !== employeeToDelete.id))
    } catch {
      // silently fail
    }
    setEmployeeToDelete(null)
    setShowDeleteEmployee(false)
  }

  const handleSaveEmployee = async (data: Partial<Employee>) => {
    if (employeeToEdit) {
      setEmployees(
        employees.map((e) =>
          e.id === employeeToEdit.id ? { ...e, ...data } as Employee : e
        )
      )
    } else {
      // Optimistic add — real save done inside EmployeeModal
      const newEmployee: Employee = {
        id: `EMP${Date.now()}`,
        name: data.name || "",
        role: (data.role as Employee["role"]) || "Admin",
        department: data.department || "",
        contact: data.contact || "",
        cnic: data.cnic || "",
      }
      setEmployees([...employees, newEmployee])
    }
    setEmployeeToEdit(null)
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ backgroundColor: "#0f1e4a" }}
    >
      <FloatingParticles />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />

        <div className="flex items-center justify-between px-8 py-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Employees & Departments</h1>
            <p className="mt-1" style={{ color: "#c8cce0" }}>
              Manage hospital staff and their departments in one place
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddEmployee(true)}
              className="flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
                boxShadow: "0 4px 15px rgba(155, 109, 255, 0.3)",
              }}
            >
              <UserPlus className="h-4 w-4" />
              Add Employee
            </button>
            <button
              onClick={() => setShowAddDepartment(true)}
              className="flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/5"
              style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}
            >
              <Building2 className="h-4 w-4" />
              Add Department
            </button>
          </div>
        </div>

        <StatCards />

        {loading ? (
          <div className="flex flex-1 items-center justify-center text-[#c8cce0]">Loading…</div>
        ) : (
          <div className="flex flex-1 gap-5 px-8 pb-20">
            <div className="w-[60%]">
              <EmployeesTable
                employees={employees}
                selectedEmployee={selectedEmployee}
                onSelectEmployee={setSelectedEmployee}
                onEditEmployee={handleEditEmployee}
                onDeleteEmployee={handleDeleteEmployee}
                departmentFilter={departmentFilter}
                onClearFilter={() => setDepartmentFilter(null)}
              />
            </div>
            <div className="w-[40%]">
              <DepartmentsPanel
                departments={departments}
                employees={employees}
                selectedDepartment={selectedDepartment}
                onSelectDepartment={setSelectedDepartment}
                onFilterByDepartment={setDepartmentFilter}
              />
            </div>
          </div>
        )}

        <EcgDecoration />
      </div>

      <EmployeeModal
        isOpen={showAddEmployee}
        onClose={() => setShowAddEmployee(false)}
        departments={departments}
        onSave={handleSaveEmployee}
      />

      <EmployeeModal
        isOpen={showEditEmployee}
        onClose={() => { setShowEditEmployee(false); setEmployeeToEdit(null) }}
        employee={employeeToEdit}
        departments={departments}
        onSave={handleSaveEmployee}
      />

      <DeleteEmployeeModal
        isOpen={showDeleteEmployee}
        onClose={() => { setShowDeleteEmployee(false); setEmployeeToDelete(null) }}
        employee={employeeToDelete}
        onConfirm={handleConfirmDelete}
      />

      <DepartmentModal
        isOpen={showAddDepartment}
        onClose={() => setShowAddDepartment(false)}
        employees={employees}
        onSave={async (data) => {
          try {
            await api.departments.create({ departmentName: data.name, description: data.description })
            const deptsData = await api.departments.getAll()
            const mapped = (deptsData as ApiDepartment[]).map((d, i) => ({
              id: `DEPT${d.DepartmentID}`,
              name: d.DepartmentName,
              description: d.Description ?? "",
              staffCount: 0,
              accentColor: DEPT_COLORS[i % DEPT_COLORS.length],
              icon: null,
            }))
            setDepartments(mapped)
          } catch { /* silently fail */ }
          setShowAddDepartment(false)
        }}
      />
    </div>
  )
}
