"use client"

import { Search, RotateCcw } from "lucide-react"

interface FiltersProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  statusFilter: string
  setStatusFilter: (status: string) => void
  dateFilter: string
  setDateFilter: (date: string) => void
  departmentFilter: string
  setDepartmentFilter: (dept: string) => void
  onReset: () => void
}

const selectStyle = {
  backgroundColor: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.15)",
}

export function Filters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  dateFilter,
  setDateFilter,
  departmentFilter,
  setDepartmentFilter,
  onReset,
}: FiltersProps) {
  return (
    <div className="flex items-center gap-4 px-8">
      {/* Search Input */}
      <div
        className="flex-1 flex items-center gap-3 px-4 py-3 rounded-[10px] focus-within:ring-1 focus-within:ring-[#00ffdd]"
        style={selectStyle}
      >
        <Search className="w-5 h-5 text-[#00ffdd]" />
        <input
          type="text"
          placeholder="Search by patient name, doctor, department..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent text-white placeholder-[#c8cce0] outline-none text-sm"
        />
      </div>

      {/* Status Filter */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="px-4 py-3 rounded-[10px] text-white text-sm outline-none cursor-pointer focus:ring-1 focus:ring-[#00ffdd]"
        style={selectStyle}
      >
        <option value="all">Filter by Status</option>
        <option value="scheduled">Scheduled</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
        <option value="pending">Pending Admission</option>
      </select>

      {/* Date Filter */}
      <select
        value={dateFilter}
        onChange={(e) => setDateFilter(e.target.value)}
        className="px-4 py-3 rounded-[10px] text-white text-sm outline-none cursor-pointer focus:ring-1 focus:ring-[#00ffdd]"
        style={selectStyle}
      >
        <option value="all">Filter by Date</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
      </select>

      {/* Department Filter */}
      <select
        value={departmentFilter}
        onChange={(e) => setDepartmentFilter(e.target.value)}
        className="px-4 py-3 rounded-[10px] text-white text-sm outline-none cursor-pointer focus:ring-1 focus:ring-[#00ffdd]"
        style={selectStyle}
      >
        <option value="all">Filter by Department</option>
        <option value="cardiology">Cardiology</option>
        <option value="neurology">Neurology</option>
        <option value="orthopedics">Orthopedics</option>
        <option value="general">General</option>
      </select>

      {/* Reset Button */}
      <button
        onClick={onReset}
        className="flex items-center gap-2 px-4 py-3 rounded-[10px] text-[#00ffdd] border border-[#00ffdd] hover:bg-[#00ffdd]/10 transition-colors text-sm"
      >
        <RotateCcw className="w-4 h-4" />
        Reset Filters
      </button>
    </div>
  )
}
