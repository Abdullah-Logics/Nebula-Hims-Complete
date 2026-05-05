"use client";

import { useState } from "react";
import {
  User,
  Activity,
  Stethoscope,
  FileText,
  Bed,
  Receipt,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CreditCard,
  Heart,
  Thermometer,
  Droplets,
} from "lucide-react";
import { Patient } from "./patient-profile-card"; // Import your interface

const tabs = [
  { id: "info", label: "Info", icon: User },
  { id: "vitals", label: "Vitals", icon: Activity },
  { id: "consultations", label: "Consultations", icon: Stethoscope },
  { id: "prescriptions", label: "Prescriptions", icon: FileText },
  { id: "bed", label: "Bed", icon: Bed },
  { id: "bill", label: "Bill", icon: Receipt },
];

export function PatientTabs({ patient }: { patient: Patient | null }) {
  const [activeTab, setActiveTab] = useState("info");

  if (!patient) return null;

  return (
    <div className="mx-8 mt-6">
      {/* Tab Bar */}
      <div
        className="flex items-center gap-0 rounded-t-lg"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3.5 text-sm transition-all relative ${
                isActive
                  ? "text-white font-semibold"
                  : "text-[#c8cce0] hover:text-white"
              }`}
              style={{
                backgroundColor: isActive ? "rgba(255, 255, 255, 0.06)" : "transparent",
              }}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {isActive && (
                <div
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{
                    background: "linear-gradient(90deg, #9b6dff, #00ffdd)",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "info" && <InfoTabContent patient={patient} />}
        {activeTab === "vitals" && <PlaceholderTab title="Vitals" />}
        {activeTab === "consultations" && <PlaceholderTab title="Consultations" />}
        {activeTab === "prescriptions" && <PlaceholderTab title="Prescriptions" />}
        {activeTab === "bed" && <PlaceholderTab title="Bed" />}
        {activeTab === "bill" && <PlaceholderTab title="Bill" />}
      </div>
    </div>
  );
}

// Pass the patient object here!
function InfoTabContent({ patient }: { patient: Patient }) {
  const isAdmitted = patient.AdmissionStatus === "Admitted";

  return (
    <div className="grid grid-cols-2 gap-6">
      {/* Left Column - Personal Information */}
      <InfoCard title="Personal Information" accentColor="#00ffdd">
        <InfoRow icon={<User className="w-4 h-4 text-[#00ffdd]" />} label="Full Name" value={patient.PatientName} />
        <InfoRow icon={<CalendarDays className="w-4 h-4 text-[#00ffdd]" />} label="Date of Birth" value={patient.DOB ? new Date(patient.DOB).toLocaleDateString() : "—"} />
        <InfoRow icon={<User className="w-4 h-4 text-[#00ffdd]" />} label="Gender" value={patient.Gender || "—"} />
        <InfoRow icon={<CreditCard className="w-4 h-4 text-[#00ffdd]" />} label="CNIC" value={patient.CNIC || "—"} />
        <InfoRow icon={<Phone className="w-4 h-4 text-[#00ffdd]" />} label="Contact No" value={patient.ContactNo || "—"} />
        {/* These might not be in your DB yet, so we leave fallbacks or map to new columns later */}
        <InfoRow icon={<Mail className="w-4 h-4 text-[#00ffdd]" />} label="Email" value="Not registered" />
        <InfoRow icon={<MapPin className="w-4 h-4 text-[#00ffdd]" />} label="Address" value="File on record" isLast />
      </InfoCard>

      {/* Right Column */}
      <div className="flex flex-col gap-6">
        {/* Admission Information */}
        <InfoCard title="Admission Information" accentColor="#fb8c00">
          <InfoRow
            icon={<Activity className="w-4 h-4 text-[#fb8c00]" />}
            label="Admission Status"
            value={
              <span
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: isAdmitted ? "rgba(0, 230, 118, 0.15)" : "rgba(255, 255, 255, 0.08)",
                  color: isAdmitted ? "#00e676" : "#9ca3af",
                  border: isAdmitted ? "1px solid rgba(0, 230, 118, 0.4)" : "1px solid rgba(255, 255, 255, 0.2)",
                }}
              >
                {patient.AdmissionStatus || "None"}
              </span>
            }
          />
          <InfoRow icon={<Bed className="w-4 h-4 text-[#fb8c00]" />} label="Assigned Bed" value={patient.AssignedBed || "—"} />
          <InfoRow icon={<Stethoscope className="w-4 h-4 text-[#fb8c00]" />} label="Assigned Doctor" value={patient.AssignedDoctor || "—"} />
          <InfoRow icon={<CalendarDays className="w-4 h-4 text-[#fb8c00]" />} label="Status Updated" value="Recently" isLast />
        </InfoCard>

        {/* Latest Vitals - Waiting on API integration */}
        <InfoCard title="Latest Vitals (Pending Live Data)" accentColor="#b388ff">
          <div className="grid grid-cols-2 gap-4">
            <VitalBox icon={<Heart className="w-5 h-5 text-[#ff6b9d]" />} label="Blood Pressure" value="—" />
            <VitalBox icon={<Thermometer className="w-5 h-5 text-[#fb8c00]" />} label="Temperature" value="—" />
            <VitalBox icon={<Activity className="w-5 h-5 text-[#00ffdd]" />} label="Heart Rate" value="—" />
            <VitalBox icon={<Droplets className="w-5 h-5 text-[#b388ff]" />} label="Blood Sugar" value="—" />
          </div>
        </InfoCard>
      </div>
    </div>
  );
}

// ... Keep InfoCard, InfoRow, VitalBox, and PlaceholderTab exactly the same as your source ...
function InfoCard({ title, accentColor, children }: { title: string; accentColor: string; children: React.ReactNode; }) {
  return (
    <div className="rounded-2xl p-7" style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.10)", backdropFilter: "blur(10px)" }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-[3px] h-5 rounded-full" style={{ backgroundColor: accentColor }} />
        <h3 className="text-white font-bold text-base">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ icon, label, value, isLast = false }: { icon: React.ReactNode; label: string; value: React.ReactNode; isLast?: boolean; }) {
  return (
    <div className={`flex items-center justify-between py-3 ${!isLast ? "border-b" : ""}`} style={{ borderColor: "rgba(255, 255, 255, 0.05)" }}>
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[#c8cce0] text-sm">{label}</span>
      </div>
      <div className="text-white text-sm">{value}</div>
    </div>
  );
}

function VitalBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: string; }) {
  return (
    <div className="rounded-[10px] p-4" style={{ backgroundColor: "rgba(255, 255, 255, 0.04)" }}>
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <p className="text-[#c8cce0] text-xs">{label}</p>
      <p className="text-white font-bold text-base mt-1">{value}</p>
    </div>
  );
}

function PlaceholderTab({ title }: { title: string }) {
  return (
    <div className="rounded-2xl p-12 flex items-center justify-center" style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.10)" }}>
      <p className="text-[#c8cce0] text-lg">{title} content will be displayed here</p>
    </div>
  );
}