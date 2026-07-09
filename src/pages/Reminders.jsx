import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, ChevronDown, Plus, Trash2, Clock, Pill } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../services/api'

const GREEN = '#065F46'
const EMERALD = '#10B981'
const LIGHT = '#ECFDF5'
const BORDER = '#A7F3D0'

const FREQ = ['DAILY', 'TWICE_DAILY', 'WEEKLY']
const freqLabel = { DAILY: 'Daily', TWICE_DAILY: 'Twice Daily', WEEKLY: 'Weekly' }
const freqColor = {
    DAILY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    TWICE_DAILY: 'bg-teal-50 text-teal-700 border-teal-200',
    WEEKLY: 'bg-green-50 text-green-700 border-green-200'
}

function formatTime(time) {
    if (!time) return ''
    const [h, m] = time.split(':')
    const hour = parseInt(h)
    return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`
}

export default function Reminders() {
    const [medicines, setMedicines] = useState([])
    const [reminders, setReminders] = useState({})
    const [expanded, setExpanded] = useState(null)
    const [form, setForm] = useState({ reminderTime: '', frequency: 'DAILY' })
    const [loading, setLoading] = useState(true)
    const [adding, setAdding] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    useEffect(() => {
        api.get('/api/medicines')
            .then(res => setMedicines(res.data))
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const loadReminders = async (id) => {
        try {
            const res = await api.get(`/api/medicines/${id}/reminders`)
            setReminders(prev => ({ ...prev, [id]: res.data }))
        } catch (err) { console.error(err) }
    }

    const handleExpand = (id) => {
        if (expanded === id) { setExpanded(null); return }
        setExpanded(id); setError('')
        setForm({ reminderTime: '', frequency: 'DAILY' })
        loadReminders(id)
    }

    const handleAdd = async (id) => {
        if (!form.reminderTime) { setError('Please select a time.'); return }
        setAdding(true); setError('')
        try {
            await api.post(`/api/medicines/${id}/reminders`, form)
            setForm({ reminderTime: '', frequency: 'DAILY' })
            loadReminders(id)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add reminder.')
        } finally { setAdding(false) }
    }

    const handleToggle = async (reminderId, medId) => {
        try { await api.put(`/api/reminders/${reminderId}/toggle`); loadReminders(medId) } catch (e) { console.error(e) }
    }

    const handleDelete = async (reminderId, medId) => {
        try { await api.delete(`/api/reminders/${reminderId}`); loadReminders(medId) } catch (e) { console.error(e) }
    }

    const totalActive = Object.values(reminders).flat().filter(r => r.active).length

    const btnStyle = {
        background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})`,
        boxShadow: '0 4px 14px rgba(6, 95, 70, 0.25)'
    }

    return (
        <div className="min-h-screen" style={{ background: LIGHT }}>
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold" style={{ color: GREEN }}>Reminders</h2>
                            <p className="text-gray-400 text-sm mt-1">Set reminders so you never miss a dose</p>
                        </div>
                        {totalActive > 0 && (
                            <div className="flex items-center gap-2 rounded-2xl px-4 py-2.5" style={{ background: LIGHT, border: `1px solid ${BORDER}` }}>
                                <Bell size={15} style={{ color: EMERALD }} />
                                <span className="text-sm font-bold" style={{ color: GREEN }}>{totalActive} active</span>
                            </div>
                        )}
                    </div>
                </motion.div>

                {loading ? (
                    <div className="flex flex-col gap-3">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl h-20 animate-pulse border" style={{ borderColor: BORDER }} />
                        ))}
                    </div>
                ) : medicines.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center py-24 bg-white rounded-2xl shadow-sm" style={{ border: `1px solid ${BORDER}` }}>
                        <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                            <Bell size={52} className="mx-auto" style={{ color: '#D1FAE5' }} />
                        </motion.div>
                        <p className="font-bold mt-6 text-lg" style={{ color: GREEN }}>No medicines yet</p>
                        <p className="text-sm text-gray-400 mt-2 mb-6">Add medicines first to set reminders</p>
                        <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                            onClick={() => navigate('/medicines')}
                            className="text-white px-7 py-3 rounded-xl font-bold text-sm"
                            style={btnStyle}>
                            Go to Medicines →
                        </motion.button>
                    </motion.div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {medicines.map((medicine, idx) => {
                            const medicineReminders = reminders[medicine.id] || []
                            const activeCount = medicineReminders.filter(r => r.active).length
                            return (
                                <motion.div key={medicine.id}
                                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="bg-white rounded-2xl border shadow-sm overflow-hidden hover:shadow-md transition-all"
                                    style={{ borderColor: BORDER }}>

                                    {/* Header row */}
                                    <motion.button onClick={() => handleExpand(medicine.id)}
                                        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-emerald-50/30 transition-colors"
                                        whileTap={{ scale: 0.998 }}>
                                        <div className="flex items-center gap-3.5">
                                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 border" style={{ background: LIGHT, borderColor: BORDER }}>
                                                <Pill size={19} style={{ color: GREEN }} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{medicine.name}</p>
                                                <p className="text-xs text-gray-400 font-medium mt-0.5">
                                                    {medicine.dosage || 'No dosage'} · <span className={medicine.status === 'ACTIVE' ? 'text-emerald-600' : 'text-red-500'}>{medicine.status}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {activeCount > 0 && (
                                                <div className="flex items-center gap-1.5 rounded-xl px-2.5 py-1" style={{ background: LIGHT, border: `1px solid ${BORDER}` }}>
                                                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: EMERALD }} />
                                                    <span className="text-xs font-bold" style={{ color: GREEN }}>{activeCount} active</span>
                                                </div>
                                            )}
                                            <motion.div animate={{ rotate: expanded === medicine.id ? 180 : 0 }} transition={{ duration: 0.2 }}>
                                                <ChevronDown size={18} className="text-gray-300" />
                                            </motion.div>
                                        </div>
                                    </motion.button>

                                    {/* Expanded content */}
                                    <AnimatePresence>
                                        {expanded === medicine.id && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
                                                className="overflow-hidden border-t" style={{ borderColor: BORDER }}>
                                                <div className="px-5 py-5" style={{ background: '#F0FDF4' }}>

                                                    {medicineReminders.length > 0 && (
                                                        <div className="flex flex-col gap-2 mb-5">
                                                            {medicineReminders.map(r => (
                                                                <motion.div key={r.id}
                                                                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                                                    className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 border shadow-sm" style={{ borderColor: BORDER }}>
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-9 h-9 rounded-xl flex items-center justify-center border" style={{ background: LIGHT, borderColor: BORDER }}>
                                                                            <Clock size={15} style={{ color: GREEN }} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-sm font-bold text-gray-900">{formatTime(r.reminderTime)}</p>
                                                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg border ${freqColor[r.frequency]}`}>
                                                                                {freqLabel[r.frequency]}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center gap-3">
                                                                        <motion.button onClick={() => handleToggle(r.id, medicine.id)}
                                                                            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200"
                                                                            style={{ background: r.active ? EMERALD : '#E5E7EB' }}
                                                                            whileTap={{ scale: 0.95 }}>
                                                                            <motion.span
                                                                                className="inline-block h-4 w-4 rounded-full bg-white shadow-sm"
                                                                                animate={{ x: r.active ? 26 : 4 }}
                                                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
                                                                        </motion.button>
                                                                        <motion.button onClick={() => handleDelete(r.id, medicine.id)}
                                                                            className="p-1.5 text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-xl transition"
                                                                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                                                                            <Trash2 size={15} />
                                                                        </motion.button>
                                                                    </div>
                                                                </motion.div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Add form */}
                                                    <div className="bg-white rounded-2xl border p-4" style={{ borderColor: BORDER }}>
                                                        <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: GREEN }}>Add New Reminder</p>
                                                        {error && <p className="text-red-500 text-xs mb-3 bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
                                                        <div className="flex gap-2 flex-wrap items-center justify-center">
                                                            <input type="time" value={form.reminderTime}
                                                                onChange={e => setForm(f => ({ ...f, reminderTime: e.target.value }))}
                                                                className="border-2 bg-gray-50 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none transition"
                                                                style={{ borderColor: '#D1FAE5' }}
                                                                onFocus={e => e.target.style.borderColor = EMERALD}
                                                                onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
                                                            <select value={form.frequency}
                                                                onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}
                                                                className="border-2 bg-gray-50 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none transition"
                                                                style={{ borderColor: '#D1FAE5', color: GREEN }}
                                                                onFocus={e => e.target.style.borderColor = EMERALD}
                                                                onBlur={e => e.target.style.borderColor = '#D1FAE5'}>
                                                                {FREQ.map(f => <option key={f} value={f}>{freqLabel[f]}</option>)}
                                                            </select>
                                                            <motion.button onClick={() => handleAdd(medicine.id)} disabled={adding}
                                                                whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                                                className="flex items-center gap-1.5 text-white px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-60"
                                                                style={btnStyle}>
                                                                <Plus size={15} />
                                                                {adding ? 'Adding…' : 'Add'}
                                                            </motion.button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
