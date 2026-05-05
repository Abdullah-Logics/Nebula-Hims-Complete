'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FloatingParticles } from '@/components/floating-particles'
import { ECGAnimation } from '@/components/ecg-animation'
import { ZigzagDivider } from '@/components/zigzag-divider'
import { NebulaLogo } from '@/components/nebula-logo'
import api from '@/lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    patientName: '',
    gender: '',
    dob: '',
    contactNo: '',
    address: '',
    cnic: '',
    email: '',
    username: '',
    password: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!form.patientName || !form.username || !form.password) {
      setError('Full name, username, and password are required.')
      return
    }

    setLoading(true)
    try {
      const res = await api.auth.register(form)
      setSuccess(res.message + ' Redirecting to login...')
      setTimeout(() => router.push('/login'), 2000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full px-4 py-3 rounded-lg text-[#0f1e4a] placeholder:text-[#999] focus:outline-none focus:ring-2 focus:ring-[#9b6dff]/50 transition-all'
  const inputStyle = { background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(200,200,220,0.6)' }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f0f0ff] to-[#ffffff]">
      {/* Left Panel */}
      <div className="relative w-[45%] bg-[#0f1e4a] flex flex-col items-center justify-center overflow-hidden">
        <FloatingParticles />
        <div className="relative z-10 flex flex-col items-center">
          <NebulaLogo />
          <p className="mt-4 text-[#c8cce0] text-lg font-normal tracking-wide">
            Join the Nebula ecosystem.
          </p>
        </div>
        <ECGAnimation />
        <ZigzagDivider />
      </div>

      {/* Right Panel */}
      <div className="relative w-[55%] flex items-center justify-center p-12 overflow-y-auto">
        <div
          className="w-full max-w-lg p-10 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.75)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          }}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#0f1e4a] mb-2">Patient Registration</h1>
            <p className="text-[#666] text-sm">Create your Nebula patient account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
            )}
            {success && (
              <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-600 text-sm">{success}</div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Full Name *</label>
                <input name="patientName" value={form.patientName} onChange={handleChange} placeholder="Your full name" className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange} className={inputClass} style={inputStyle}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Date of Birth</label>
                <input name="dob" type="date" value={form.dob} onChange={handleChange} className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Contact No.</label>
                <input name="contactNo" value={form.contactNo} onChange={handleChange} placeholder="e.g. 0300-1234567" className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">CNIC</label>
                <input name="cnic" value={form.cnic} onChange={handleChange} placeholder="e.g. 35200-1234567-1" className={inputClass} style={inputStyle} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Address</label>
                <input name="address" value={form.address} onChange={handleChange} placeholder="Home address" className={inputClass} style={inputStyle} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@email.com" className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Username *</label>
                <input name="username" value={form.username} onChange={handleChange} placeholder="Choose a username" className={inputClass} style={inputStyle} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0f1e4a] mb-1">Password *</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Choose a password" className={inputClass} style={inputStyle} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-white font-bold text-lg transition-all hover:scale-[1.02] hover:shadow-lg disabled:opacity-70 mt-2"
              style={{ background: 'linear-gradient(135deg, #9b6dff 0%, #00e5cc 100%)', boxShadow: '0 4px 15px rgba(155,109,255,0.3)' }}
            >
              {loading ? 'Registering...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#666] text-sm">
              Already have an account?{' '}
              <Link href="/login" className="text-[#9b6dff] font-bold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
