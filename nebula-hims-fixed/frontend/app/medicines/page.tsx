"use client"

import { useState, useMemo, useEffect } from "react"
import { Pill, Package, Search, ChevronDown } from "lucide-react"
import { FloatingParticles } from "@/components/nebula/floating-particles"
import { Navbar } from "@/components/nebula/navbar" 
import { StatCards } from "@/components/nebula/stat-cards"
import { MedicineTable } from "@/components/nebula/medicine-table"
import { MedicineDrawer } from "@/components/nebula/medicine-drawer"
import { RevenueAnalytics } from "@/components/nebula/revenue-analytics"
import { EcgDecoration as ECGDecoration } from "@/components/nebula/ecg-decoration"
import { AddMedicineModal } from "@/components/nebula/modals/add-medicine-modal"
import { EditMedicineModal } from "@/components/nebula/modals/edit-medicine-modal"
import { RestockModal } from "@/components/nebula/modals/restock-modal"
import { DeleteMedicineModal } from "@/components/nebula/modals/delete-medicine-modal"
import { ViewDetailsModal } from "@/components/nebula/modals/view-details-modal"
import { type Medicine } from "@/lib/medicine-data" 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import api from "@/lib/api"

// Mapping to match your backend SQL columns exactly
interface ApiInventory {
  MedicineID: number
  MedicineName?: string
  Formula?: string
  Category?: string
  Price?: number
  Quantity?: number
  Sales?: number
  SupplierName?: string
  ExpiryDate?: string
}

function mapMedicine(m: ApiInventory): Medicine {
  const stock = m.Quantity ?? 0
  const price = m.Price ?? 0
  const sold = m.Sales ?? 0
  return {
    id: `MED${String(m.MedicineID).padStart(3, "0")}`,
    name: m.MedicineName ?? "—",
    formula: m.Formula ?? "—",
    category: m.Category ?? "General",
    unitPrice: price,
    currentStock: stock,
    sales: sold,
    stockValue: stock * price,
    supplier: m.SupplierName ?? "—",
    expiryDate: m.ExpiryDate ?? "",
  }
}

type FilterTab = "all" | "low" | "out"
type SortOption = "name" | "price-high" | "price-low" | "stock-low" | "revenue-high"

export default function MedicinesPharmacyPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [filterTab, setFilterTab] = useState<FilterTab>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOption, setSortOption] = useState<SortOption>("name")
  const [currentPage, setCurrentPage] = useState(1)

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [restockModalOpen, setRestockModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false)
  const [modalMedicine, setModalMedicine] = useState<Medicine | null>(null)

  const fetchMedicines = () => {
    // ✅ No more fake getAll() fallbacks. Strictly using getInventory!
    api.pharmacy.getInventory()
      .then((data: any) => setMedicines((data as ApiInventory[]).map(mapMedicine)))
      .catch((err) => console.error("Fetch Error:", err))
      .finally(() => setLoading(false))
  }
  
  useEffect(() => { fetchMedicines() }, [])

  const stats = useMemo(() => ({
    totalMedicines: medicines.length,
    totalStockValue: medicines.reduce((sum, m) => sum + m.stockValue, 0),
    lowStockCount: medicines.filter((m) => m.currentStock > 0 && m.currentStock < 50).length,
    outOfStockCount: medicines.filter((m) => m.currentStock === 0).length,
  }), [medicines])

  const filteredMedicines = useMemo(() => {
    let result = [...medicines]
    if (filterTab === "low") result = result.filter((m) => m.currentStock > 0 && m.currentStock < 50)
    else if (filterTab === "out") result = result.filter((m) => m.currentStock === 0)
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter((m) => m.name.toLowerCase().includes(q) || m.formula.toLowerCase().includes(q))
    }
    switch (sortOption) {
      case "name": result.sort((a, b) => a.name.localeCompare(b.name)); break
      case "price-high": result.sort((a, b) => b.unitPrice - a.unitPrice); break
      case "price-low": result.sort((a, b) => a.unitPrice - b.unitPrice); break
      case "stock-low": result.sort((a, b) => a.currentStock - b.currentStock); break
      case "revenue-high": result.sort((a, b) => (b.sales * b.unitPrice) - (a.sales * a.unitPrice)); break
    }
    return result
  }, [medicines, filterTab, searchQuery, sortOption])

  const totalPages = Math.ceil(filteredMedicines.length / 8) || 1
  const paginatedMedicines = filteredMedicines.slice((currentPage - 1) * 8, currentPage * 8)
  
  const revenueData = useMemo(() => {
    return [...medicines]
      .map(m => ({ name: m.name, revenue: m.sales * m.unitPrice }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  }, [medicines])
  
  const mostSoldMedicine = useMemo(() => [...medicines].sort((a, b) => b.sales - a.sales)[0], [medicines])

  // Modals Handlers
  const handleAddMedicine = async (data: { name: string; formula: string; unitPrice: number; initialStock: number }) => {
    try {
      await api.medicines.create({
        medicineName: data.name,
        formula: data.formula,      
        price: data.unitPrice,      
        quantity: data.initialStock 
      })
      setAddModalOpen(false)
      fetchMedicines()
    } catch (err: any) { alert("Add Failed: " + (err.message || "Check terminal")) }
  }

  const handleSaveEdit = async (id: string, updates: { name: string; formula: string; unitPrice: number }) => {
    try {
      const numId = parseInt(id.replace("MED", ""))
      await api.medicines.update(numId, { 
        medicineName: updates.name, 
        formula: updates.formula, 
        price: updates.unitPrice    
      })
      setEditModalOpen(false)
      if (drawerOpen) setDrawerOpen(false)
      fetchMedicines()
    } catch (err: any) { alert("Edit Failed: " + (err.message || "Check terminal")) }
  }

  const handleConfirmRestock = async (id: string, quantity: number) => {
    try {
      const numId = parseInt(id.replace("MED", ""))
      await api.pharmacy.restock(numId, quantity)
      setRestockModalOpen(false)
      if (drawerOpen) setDrawerOpen(false)
      fetchMedicines()
    } catch (err: any) { alert("Restock Failed: " + (err.message || "Check terminal")) }
  }

  const handleConfirmDelete = async (id: string) => {
    try {
      const numId = parseInt(id.replace("MED", ""))
      await api.medicines.delete(numId)
      setDeleteModalOpen(false)
      if (selectedMedicine?.id === id) { setSelectedMedicine(null); setDrawerOpen(false) }
      fetchMedicines()
    } catch (err: any) { alert("Delete Failed: " + (err.message || "Check terminal")) }
  }

  const sortLabels: Record<SortOption, string> = {
    name: "Name A-Z", "price-high": "Price High-Low", "price-low": "Price Low-High",
    "stock-low": "Stock Low-High", "revenue-high": "Revenue High-Low",
  }

  return (
    <div className="min-h-screen bg-[#0f1e4a]">
      <FloatingParticles />

      {/* No Sidebar, just full width content with Navbar on top */}
      <div className="relative z-10 w-full flex flex-col">
        <Navbar />
        
        <main className="p-8 w-full max-w-[1600px] mx-auto">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[32px] font-bold text-white">Medicines & Pharmacy</h1>
              <p className="mt-2 text-[#c8cce0]">Manage medicine inventory, track stock levels, and monitor pharmacy performance</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setAddModalOpen(true)}
                className="flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #9b6dff, #00ffdd)", boxShadow: "0 4px 16px rgba(155, 109, 255, 0.3)" }}
              >
                <Pill className="h-4 w-4" />
                Add Medicine
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-[10px] border border-white/20 bg-transparent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.06]">
                    <Package className="h-4 w-4" />
                    Restock Inventory
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="max-h-64 w-56 overflow-y-auto border-white/10 bg-[#162040]">
                  {medicines.map((medicine) => (
                    <DropdownMenuItem
                      key={medicine.id}
                      onClick={() => { setModalMedicine(medicine); setRestockModalOpen(true) }}
                      className="cursor-pointer text-white hover:bg-white/10 focus:bg-white/10 focus:text-white"
                    >
                      {medicine.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mb-8">
            <StatCards
              totalMedicines={stats.totalMedicines}
              totalStockValue={stats.totalStockValue}
              lowStockCount={stats.lowStockCount}
              outOfStockCount={stats.outOfStockCount}
              onFilterLowStock={() => { setFilterTab("low"); setCurrentPage(1) }}
              onFilterOutOfStock={() => { setFilterTab("out"); setCurrentPage(1) }}
            />
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              {(["all", "low", "out"] as FilterTab[]).map((key) => (
                <button
                  key={key}
                  onClick={() => { setFilterTab(key); setCurrentPage(1) }}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${filterTab === key ? "bg-gradient-to-r from-[#9b6dff] to-[#00ffdd] text-white" : "border border-white/10 bg-white/[0.06] text-[#c8cce0] hover:bg-white/[0.08]"}`}
                >
                  {key === "all" ? "All Medicines" : key === "low" ? "Low Stock" : "Out of Stock"}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#00ffdd]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
                  placeholder="Search by medicine name or formula..."
                  className="h-10 w-72 rounded-lg border border-white/[0.12] bg-white/[0.08] pl-10 pr-4 text-sm text-white placeholder:text-[#c8cce0]/60 focus:border-[#00ffdd]/50 focus:outline-none"
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.08] px-4 py-2 text-sm text-white">
                    Sort by: {sortLabels[sortOption]}
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="border-white/10 bg-[#162040]">
                  {(Object.keys(sortLabels) as SortOption[]).map((option) => (
                    <DropdownMenuItem key={option} onClick={() => setSortOption(option)} className="cursor-pointer text-white hover:bg-white/10 focus:bg-white/10 focus:text-white">
                      {sortLabels[option]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[#c8cce0]">Loading medicines…</div>
          ) : (
            <div className="mb-8">
              <MedicineTable
                medicines={paginatedMedicines}
                selectedMedicine={selectedMedicine}
                onSelectMedicine={(m) => { setSelectedMedicine(m); setDrawerOpen(true) }}
                onViewDetails={(m) => { setModalMedicine(m); setViewDetailsModalOpen(true) }}
                onEdit={(m) => { setModalMedicine(m); setEditModalOpen(true) }}
                onRestock={(m) => { setModalMedicine(m); setRestockModalOpen(true) }}
                onDelete={(m) => { setModalMedicine(m); setDeleteModalOpen(true) }}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalCount={filteredMedicines.length}
              />
            </div>
          )}

          <div className="mb-8">
            <RevenueAnalytics
              data={revenueData}
              highestRevenueMedicine={revenueData[0]?.name || "N/A"}
              mostSoldMedicine={mostSoldMedicine?.name || "N/A"}
              mostSoldCount={mostSoldMedicine?.sales || 0}
              criticalStockCount={stats.outOfStockCount}
            />
          </div>

          <ECGDecoration />
        </main>
      </div>

      <MedicineDrawer
        medicine={selectedMedicine}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onRestock={(m) => { setModalMedicine(m); setRestockModalOpen(true) }}
        onEdit={(m) => { setModalMedicine(m); setEditModalOpen(true) }}
      />

      <AddMedicineModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} onAdd={handleAddMedicine} />
      <EditMedicineModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} medicine={modalMedicine} onSave={handleSaveEdit} />
      <RestockModal isOpen={restockModalOpen} onClose={() => setRestockModalOpen(false)} medicine={modalMedicine} onRestock={handleConfirmRestock} />
      <DeleteMedicineModal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} medicine={modalMedicine} onDelete={handleConfirmDelete} />
      <ViewDetailsModal isOpen={viewDetailsModalOpen} onClose={() => setViewDetailsModalOpen(false)} medicine={modalMedicine} onRestock={(m) => { setModalMedicine(m); setRestockModalOpen(true) }} />
    </div>
  )
}