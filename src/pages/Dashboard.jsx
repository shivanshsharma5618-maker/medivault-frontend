import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { Pill, CheckCircle, AlertTriangle, Clock, Bell, Activity, ChevronRight, Bot } from 'lucide-react'
import api from '../services/api'

function AnimatedNumber({ value, duration = 1000 }) {
    const [display, setDisplay] = useState(0)
    useEffect(() => {
        if (!value) return
        let start = 0
        const steps = 30
        const inc = value / steps
        const interval = duration / steps
        const timer = setInterval(() => {
            start += inc
            if (start >= value) { setDisplay(value); clearInterval(timer) }
            else setDisplay(Math.floor(start))
        }, interval)
        return () => clearInterval(timer)
    }, [value, duration])
    return <span>{display}</span>
}

function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 animate-pulse shadow-sm">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl mb-4 mx-auto" />
            <div className="h-3 bg-emerald-50 rounded w-20 mb-3 mx-auto" />
            <div className="h-8 bg-emerald-50 rounded w-12 mx-auto" />
        </div>
    )
}

const stats = [
    { key: 'totalMedicines', label: 'Total Medicines', icon: Pill, iconColor: 'text-emerald-600', bg: 'from-emerald-500 to-teal-600', light: 'bg-emerald-50', border: 'border-emerald-100' },
    { key: 'activeMedicines', label: 'Active', icon: CheckCircle, iconColor: 'text-green-600', bg: 'from-green-500 to-emerald-500', light: 'bg-green-50', border: 'border-green-100' },
    { key: 'expiredMedicines', label: 'Expired', icon: AlertTriangle, iconColor: 'text-red-500', bg: 'from-red-500 to-rose-500', light: 'bg-red-50', border: 'border-red-100' },
    { key: 'expiringWithin30Days', label: 'Expiring Soon', icon: Clock, iconColor: 'text-amber-600', bg: 'from-amber-500 to-yellow-500', light: 'bg-amber-50', border: 'border-amber-100' },
    { key: 'totalReminders', label: 'Total Reminders', icon: Bell, iconColor: 'text-teal-600', bg: 'from-teal-500 to-emerald-600', light: 'bg-teal-50', border: 'border-teal-100' },
    { key: 'activeReminders', label: 'Active Reminders', icon: Activity, iconColor: 'text-emerald-700', bg: 'from-emerald-600 to-green-500', light: 'bg-emerald-50', border: 'border-emerald-100' },
]

const quickLinks = [
    { label: 'Medicine Cabinet', desc: 'View, add and manage your medicines', icon: Pill, to: '/medicines', grad: 'from-emerald-600 to-teal-700' },
    { label: 'Reminders', desc: 'Set and manage dosage reminders', icon: Bell, to: '/reminders', grad: 'from-teal-700 to-emerald-800' },
    { label: 'AI Assistant', desc: 'Ask questions about your medicines', icon: Bot, to: '/chat', grad: 'from-green-600 to-emerald-700' },
]

export default function Dashboard() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const { username } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        api.get('/api/dashboard')
            .then(res => setData(res.data))
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
    const greetEmoji = hour < 12 ? '☀️' : hour < 17 ? '🌤️' : '🌙'

    return (
        <div className="min-h-screen" style={{ background: '#ECFDF5' }}>
            <Navbar />

            {/* Hero banner */}
            <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065F46 50%, #047857 100%)' }}>
                <div className="absolute inset-0">
                    <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(255,255,255,0.06) 0%, transparent 60%)' }} />
                    {[{ s: 300, t: '-30%', r: '0%' }, { s: 200, t: '15%', r: '20%' }, { s: 130, b: '-20%', r: '40%' }].map((c, i) => (
                        <motion.div key={i} className="absolute rounded-full border border-white/10"
                            style={{ width: c.s, height: c.s, top: c.t, right: c.r, bottom: c.b }}
                            animate={{ rotate: 360 }} transition={{ duration: 40 + i * 10, repeat: Infinity, ease: 'linear' }} />
                    ))}
                </div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                        <p className="text-emerald-300 text-sm font-medium mb-1">{greetEmoji} {greeting}</p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-white">{username} 👋</h1>
                        <p className="text-emerald-200 mt-2 text-sm max-w-md">Here's your health dashboard. Stay on top of your medicines and reminders.</p>
                    </motion.div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

                {/* Stat cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 -mt-6 mb-10">
                    {loading
                        ? [...Array(6)].map((_, i) => <SkeletonCard key={i} />)
                        : stats.map((s, i) => {
                            const Icon = s.icon
                            return (
                                <motion.div key={s.key}
                                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.07 }}
                                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                    className="bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300 p-5 sm:p-6 text-center relative overflow-hidden"
                                    style={{ borderColor: '#A7F3D0' }}>
                                    <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${s.bg} opacity-5 rounded-bl-full`} />
                                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl border mb-3 ${s.light} ${s.border}`}>
                                        <Icon size={22} className={s.iconColor} />
                                    </div>
                                    <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide">{s.label}</p>
                                    <p className="text-3xl font-bold mt-1" style={{ color: '#065F46' }}>
                                        <AnimatedNumber value={data?.[s.key] ?? 0} />
                                    </p>
                                </motion.div>
                            )
                        })
                    }
                </div>

                {/* Quick access */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-lg font-bold" style={{ color: '#065F46' }}>Quick Access</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {quickLinks.map((link, i) => {
                            const Icon = link.icon
                            return (
                                <motion.button key={link.to} onClick={() => navigate(link.to)}
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 + i * 0.1 }}
                                    whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }}
                                    className="bg-white rounded-2xl border p-6 text-center hover:shadow-xl transition-all duration-300 group relative overflow-hidden flex flex-col items-center"
                                    style={{ borderColor: '#A7F3D0' }}>
                                    <div className={`absolute inset-0 bg-gradient-to-br ${link.grad} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                                    <div className={`w-14 h-14 bg-gradient-to-br ${link.grad} rounded-2xl flex items-center justify-center mb-4 shadow-lg`}>
                                        <Icon size={26} className="text-white" />
                                    </div>
                                    <p className="font-bold text-gray-900 mb-1 text-center">{link.label}</p>
                                    <p className="text-sm text-gray-400 leading-relaxed text-center">{link.desc}</p>
                                    <div className="flex items-center justify-center gap-1 mt-4 text-sm font-semibold" style={{ color: '#065F46' }}>
                                        <span>Open</span>
                                        <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                                            <ChevronRight size={16} />
                                        </motion.span>
                                    </div>
                                </motion.button>
                            )
                        })}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
