"use client"

import { AlertTriangle, Eye, EyeOff, X } from "lucide-react"
import { useState, useEffect } from "react"
import type { Employee } from "./employees-table"
import type { Department } from "./departments-panel"

// ─── Modal Backdrop ────────────────────────────────────────────────────────────
function ModalBackdrop({
  children,
  onClose,
  glowColor = "rgba(155, 109, 255, 0.2)",
}: {
  children: React.ReactNode
  onClose: () => void
  glowColor?: string
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative max-h-[90vh] overflow-auto rounded-[20px] p-9"
        style={{
          backgroundColor: "#0f1e4a",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(20px)",
          boxShadow: `0 25px 50px -12px ${glowColor}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

// ─── Input Field ───────────────────────────────────────────────────────────────
function InputField({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
  showPasswordToggle = false,
}: {
  label: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  type?: string
  showPasswordToggle?: boolean
}) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm" style={{ color: "#c8cce0" }}>
        {label}
      </label>
      <div className="relative">
        <input
          type={showPasswordToggle ? (showPassword ? "text" : "password") : type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-[10px] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.15)",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "rgba(0, 255, 221, 0.5)"
            e.currentTarget.style.boxShadow = "0 0 10px rgba(0, 255, 221, 0.2)"
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)"
            e.currentTarget.style.boxShadow = "none"
          }}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Select Field ──────────────────────────────────────────────────────────────
function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm" style={{ color: "#c8cce0" }}>
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[10px] px-4 py-3 text-sm text-white focus:outline-none"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
        }}
      >
        <option value="">Select {label}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

// ─── Add / Edit Employee Modal ─────────────────────────────────────────────────
// ─── Add / Edit Employee Modal ─────────────────────────────────────────────────
export function EmployeeModal({
  isOpen,
  onClose,
  employee,
  departments,
  onSave,
}: {
  isOpen: boolean
  onClose: () => void
  employee?: Employee | null
  departments: Department[]
  // ✅ FIXED Prop Type to accept departmentId
  onSave: (data: Partial<Employee> & { email?: string; username?: string; password?: string; departmentId?: string | number }) => void
}) {
  const isEdit = !!employee

  const emptyForm = {
    name: "",
    role: "",
    department: "",
    contact: "",
    cnic: "",
    email: "",
    username: "",
    password: "",
  }

  const [formData, setFormData] = useState(emptyForm)

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name:       employee?.name       ?? "",
        role:       employee?.role       ?? "",
        department: employee?.department ?? "",
        contact:    employee?.contact    ?? "",
        cnic:       employee?.cnic       ?? "",
        email:      "",
        username:   "",
        password:   "",
      })
    }
  }, [isOpen, employee])

  if (!isOpen) return null

  const ROLES: Employee["role"][] = ["Doctor", "Nurse", "Admin", "Receptionist", "Technician"]
  const roleOptions = ROLES.map((r) => ({ value: r, label: r }))
  const deptOptions = departments.map((d) => ({ value: d.name, label: d.name }))

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="w-[580px]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {isEdit ? "Edit Employee" : "Add New Employee"}
          </h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-6 h-px w-full" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }} />

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Full Name"
              placeholder="Enter full name..."
              value={formData.name}
              onChange={(v) => setFormData((p) => ({ ...p, name: v }))}
            />
            <SelectField
              label="Role"
              value={formData.role}
              onChange={(v) => setFormData((p) => ({ ...p, role: v }))}
              options={roleOptions}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SelectField
              label="Department"
              value={formData.department}
              onChange={(v) => setFormData((p) => ({ ...p, department: v }))}
              options={deptOptions}
            />
            <InputField
              label="Contact Number"
              placeholder="e.g. 0300-1234567"
              value={formData.contact}
              onChange={(v) => setFormData((p) => ({ ...p, contact: v }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="CNIC"
              placeholder="e.g. 35201-1234567-1"
              value={formData.cnic}
              onChange={(v) => setFormData((p) => ({ ...p, cnic: v }))}
            />
            <InputField
              label="Email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={(v) => setFormData((p) => ({ ...p, email: v }))}
              type="email"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Username"
              placeholder="Create username"
              value={formData.username}
              onChange={(v) => setFormData((p) => ({ ...p, username: v }))}
            />
            <InputField
              label="Password"
              placeholder={isEdit ? "Leave blank to keep current" : "Create password"}
              value={formData.password}
              onChange={(v) => setFormData((p) => ({ ...p, password: v }))}
              showPasswordToggle
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-[10px] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              // ✅ FIXED: Look up the real numeric ID of the department based on the name!
              const selectedDept = departments.find((d) => d.name === formData.department);
              const cleanDeptId = selectedDept ? selectedDept.id.replace(/\D/g, "") : undefined;

              onSave({ 
                ...formData, 
                role: formData.role as Employee["role"],
                departmentId: cleanDeptId // ✅ Now sends the clean number to the backend!
              })
              onClose()
            }}
            className="rounded-[10px] px-6 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 4px 15px rgba(155, 109, 255, 0.3)",
            }}
          >
            {isEdit ? "Save Changes" : "Save Employee"}
          </button>
        </div>
      </div>
    </ModalBackdrop>
  )
}
// ─── Delete Employee Modal ─────────────────────────────────────────────────────
export function DeleteEmployeeModal({
  isOpen,
  onClose,
  employee,
  onConfirm,
}: {
  isOpen: boolean
  onClose: () => void
  employee: Employee | null
  onConfirm: () => void
}) {
  if (!isOpen || !employee) return null

  return (
    <ModalBackdrop onClose={onClose} glowColor="rgba(255, 107, 107, 0.20)">
      <div className="w-[420px] text-center">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold" style={{ color: "#ff6b8a" }}>
            Delete Employee
          </h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-6 flex justify-center">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: "rgba(255, 107, 138, 0.15)" }}
          >
            <AlertTriangle className="h-8 w-8" style={{ color: "#ff6b8a" }} />
          </div>
        </div>

        <p className="mb-4 font-semibold text-white">
          This will permanently delete this employee record.
        </p>

        <div
          className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-2"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
        >
          <span className="text-sm text-white">{employee.name}</span>
          <span className="text-sm text-white/60">•</span>
          <span className="text-sm text-white/60">{employee.role}</span>
          <span className="text-sm text-white/60">•</span>
          <span className="text-sm text-white/60">{employee.department}</span>
        </div>

        <div
          className="mb-6 rounded-[10px] p-4"
          style={{
            backgroundColor: "rgba(255, 107, 107, 0.08)",
            border: "1px solid rgba(255, 107, 107, 0.20)",
          }}
        >
          <p className="text-sm" style={{ color: "#ff6b8a" }}>
            This will remove all login access for this employee.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onClose}
            className="w-full rounded-[10px] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm()
              onClose()
            }}
            className="w-full rounded-[10px] px-6 py-2.5 text-sm font-bold transition-all hover:opacity-90"
            style={{ backgroundColor: "#ff6b8a", color: "#0f1e4a" }}
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </ModalBackdrop>
  )
}

// ─── Add Department Modal ──────────────────────────────────────────────────────
export function DepartmentModal({
  isOpen,
  onClose,
  employees,
  onSave,
}: {
  isOpen: boolean
  onClose: () => void
  employees: Employee[]
  onSave: (data: { name: string; description: string; head: string }) => void
}) {
  const [formData, setFormData] = useState({ name: "", description: "", head: "" })

  // ✅ Reset form each time modal opens
  useEffect(() => {
    if (isOpen) setFormData({ name: "", description: "", head: "" })
  }, [isOpen])

  if (!isOpen) return null

  // ✅ Doctor options always built from the live employees prop
  const doctorOptions = employees
    .filter((e) => e.role === "Doctor")
    .map((e) => ({ value: e.id, label: e.name }))

  return (
    <ModalBackdrop onClose={onClose} glowColor="rgba(0, 255, 221, 0.15)">
      <div className="w-[480px]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Add New Department</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-6 h-px w-full" style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }} />

        <div className="space-y-4">
          <InputField
            label="Department Name"
            placeholder="e.g. Radiology"
            value={formData.name}
            onChange={(v) => setFormData((p) => ({ ...p, name: v }))}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm" style={{ color: "#c8cce0" }}>
              Description
            </label>
            <textarea
              placeholder="Brief description of this department's function..."
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              className="w-full resize-none rounded-[10px] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            />
          </div>
          <SelectField
            label="Department Head"
            value={formData.head}
            onChange={(v) => setFormData((p) => ({ ...p, head: v }))}
            options={doctorOptions}
          />
          {doctorOptions.length === 0 && (
            <p className="text-xs text-white/40 italic">
              No doctors found. Add a doctor first to assign a department head.
            </p>
          )}
        </div>

        <div className="mt-8 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-[10px] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            style={{ border: "1px solid rgba(255, 255, 255, 0.20)" }}
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(formData)
              onClose()
            }}
            disabled={!formData.name.trim()}
            className="rounded-[10px] px-6 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #9b6dff, #00ffdd)",
              boxShadow: "0 4px 15px rgba(155, 109, 255, 0.3)",
            }}
          >
            Save Department
          </button>
        </div>
      </div>
    </ModalBackdrop>
  )
}