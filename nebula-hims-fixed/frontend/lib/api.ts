/**
 * Nebula HIMS — Centralized API Client
 *
 * All frontend API calls go through here.
 * Automatically attaches the JWT token from localStorage.
 * Usage:
 * import api from '@/lib/api'
 * const patients = await api.patients.getAll()
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ─── Core Fetch Helper ────────────────────────────────────────────────────────

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('nebula_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // ✅ ADDED: cache: 'no-store' forces Next.js to fetch fresh data every time
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store' as RequestCache, 
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(err.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

const auth = {
  login: (username: string, password: string) =>
    request<{ token: string; userType: string; user: Record<string, unknown> }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (data: Record<string, unknown>) =>
    request<{ message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ─── Patients ─────────────────────────────────────────────────────────────────

const patients = {
  getAll: () => request<unknown[]>('/patients'),
  // NEW: Fetch only patients assigned to a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/patients/doctor/${doctorId}`),
  getById: (id: number) => request<unknown>(`/patients/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/patients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── Employees ────────────────────────────────────────────────────────────────

const employees = {
  getAll: () => request<unknown[]>('/employees'),
  getById: (id: number) => request<unknown>(`/employees/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/employees', { method: 'POST', body: JSON.stringify(data) }),
  // NEW: Added update route
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/employees/${id}`, { method: 'DELETE' }),
};
// ─── Departments ──────────────────────────────────────────────────────────────

const departments = {
  getAll: () => request<unknown[]>('/departments'),
  getById: (id: number) => request<unknown>(`/departments/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/departments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/departments/${id}`, { method: 'DELETE' }),
};

// ─── Appointments ─────────────────────────────────────────────────────────────

const appointments = {
  getAll: () => request<unknown[]>('/appointments'),
  // NEW: Fetch only appointments scheduled for a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/appointments/doctor/${doctorId}`),
  // Fetch appointments for a specific patient (server endpoint)
  getForPatient: (patientId: number) => request<unknown[]>(`/appointments/patient/${patientId}`),
  // Backwards-compatible alias used in some components
  // ✅ Fixed - fetches all then filters by PatientID
getByPatient: (patientId: number) =>
  request<unknown[]>('/appointments').then((data) =>
    (data as { PatientID?: number }[]).filter((a) => a.PatientID === patientId)
  ),
  getById: (id: number) => request<unknown>(`/appointments/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/appointments/${id}`, { method: 'DELETE' }),
  markForAdmission: (id: number) =>
    request<{ message: string }>(`/appointments/${id}/admit`, { method: 'PATCH' }),
  getToday: () => request<unknown[]>('/q/appointments/today'),
  getMonthly: () => request<unknown[]>('/q/appointments/monthly'),
  getByDoctor: (doctorId: number, from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return request<unknown[]>(`/q/appointments/doctor/${doctorId}?${params}`);
  },
};

// ─── Admissions ───────────────────────────────────────────────────────────────

const admissions = {
  getAll: () => request<unknown[]>('/admissions'),
  // NEW: Fetch only admissions overseen by a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/admissions/doctor/${doctorId}`),
  getPending: () => request<unknown[]>('/admissions/pending'),
  admit: (data: { patientId: number; bedId: number; vitalsId?: number }) =>
    request<{ message: string }>('/admissions', { method: 'POST', body: JSON.stringify(data) }),
  discharge: (id: number) =>
    request<{ message: string }>(`/admissions/${id}`, { method: 'DELETE' }),
};

// ─── Beds ─────────────────────────────────────────────────────────────────────

const beds = {
  getAll: () => request<unknown[]>('/beds'),
  // NEW: Fetch beds assigned to patients of a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/beds/doctor/${doctorId}`),
  getById: (id: number) => request<unknown>(`/beds/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/beds', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/beds/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/beds/${id}`, { method: 'DELETE' }),
  getOccupancy: () => request<unknown[]>('/q/beds'),
};

// ─── Medicines ────────────────────────────────────────────────────────────────

const medicines = {
  getAll: () => request<unknown[]>('/medicines'),
  getById: (id: number) => request<unknown>(`/medicines/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string; medicineId: number }>('/medicines', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/medicines/${id}`, { method: 'DELETE' }),
};

// ─── Pharmacy ─────────────────────────────────────────────────────────────────

const pharmacy = {
  getInventory: () => request<unknown[]>('/pharmacy'),
  getLowStock: () => request<unknown[]>('/pharmacy/low-stock'),
  restock: (id: number, addQuantity: number) =>
    request<{ message: string }>(`/pharmacy/${id}/restock`, {
      method: 'PUT',
      body: JSON.stringify({ addQuantity }),
    }),
  getRevenue: () => request<unknown[]>('/q/pharmacy/revenue'),
  getTop5: () => request<unknown[]>('/q/pharmacy/top5'),
};

// ─── Prescriptions ────────────────────────────────────────────────────────────

const prescriptions = {
  getAll: () => request<unknown[]>('/prescriptions'),
  // NEW: Fetch prescriptions written by a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/prescriptions/doctor/${doctorId}`),
  getByPatient: (patientId: number) => request<unknown[]>(`/prescriptions/patient/${patientId}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/prescriptions', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/prescriptions/${id}`, { method: 'DELETE' }),
};

// ─── Consultations ────────────────────────────────────────────────────────────

const consultations = {
  getAll: () => request<unknown[]>('/consultations'),
  // NEW: Fetch consultations belonging to a specific doctor
  getForDoctor: (doctorId: number) => request<unknown[]>(`/consultations/doctor/${doctorId}`),
  getByPatient: (patientId: number) => request<unknown[]>(`/consultations/patient/${patientId}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string }>('/consultations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, note: string) =>
    request<{ message: string }>(`/consultations/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ note }),
    }),
  delete: (id: number) =>
    request<{ message: string }>(`/consultations/${id}`, { method: 'DELETE' }),
};

// ─── Vitals ───────────────────────────────────────────────────────────────────

const vitals = {
  getAll: () => request<unknown[]>('/vitals'),
  getById: (id: number) => request<unknown>(`/vitals/${id}`),
  create: (data: Record<string, unknown>) =>
    request<{ message: string; vitalsId: number }>('/vitals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ message: string }>(`/vitals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<{ message: string }>(`/vitals/${id}`, { method: 'DELETE' }),
};

// ─── Queries / Reports ────────────────────────────────────────────────────────

const queries = {
  searchPatients: (name: string) =>
    request<unknown[]>(`/q/patients/search?name=${encodeURIComponent(name)}`),
  getAllPatients: () => request<unknown[]>('/q/patients/all'),
  getPatientBill: (patientId: number) => request<unknown>(`/q/patients/${patientId}/bill`),
  getPatientConsultations: (patientId: number) =>
    request<unknown[]>(`/q/patients/${patientId}/consultations`),
  getAdmissionSummary: () => request<unknown[]>('/q/patients/admission-summary'),
  getDoctorWorkload: () => request<unknown[]>('/q/doctors/workload'),
  getBusiestDepartments: () => request<unknown[]>('/q/departments/busiest'),
  getAuditLog: () => request<unknown[]>('/q/audit'),
};

// ─── Export ───────────────────────────────────────────────────────────────────

const api = {
  auth,
  patients,
  employees,
  departments,
  appointments,
  admissions,
  beds,
  medicines,
  pharmacy,
  prescriptions,
  consultations,
  vitals,
  queries,
};

export default api;