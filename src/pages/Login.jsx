import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, Pill, Bell, Heart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const features = [
    { icon: Pill, label: 'Medicine Tracking', desc: 'Organise all your medicines in one place' },
    { icon: Bell, label: 'Smart Reminders', desc: 'Never miss a dose again' },
    { icon: Heart, label: 'AI Health Assistant', desc: 'Get instant medicine info' },
]

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPw, setShowPw] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault(); setError(''); setLoading(true)
        try {
            const res = await api.post('/api/auth/login', { username, password })
            login(res.data.token, username)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.error || 'Invalid credentials. Please try again.')
        } finally { setLoading(false) }
    }

    return (
        <div className="min-h-screen flex">

            {/* Left panel */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
                style={{ background: 'linear-gradient(145deg, #064e3b 0%, #065F46 40%, #047857 100%)' }}>
                <div className="absolute inset-0 overflow-hidden">
                    {[
                        { w: 400, h: 400, top: '-10%', left: '-10%', opacity: 0.07 },
                        { w: 300, h: 300, bottom: '10%', right: '-5%', opacity: 0.09 },
                        { w: 180, h: 180, top: '40%', left: '60%', opacity: 0.06 },
                    ].map((c, i) => (
                        <motion.div key={i}
                            className="absolute rounded-full border border-white"
                            style={{ width: c.w, height: c.h, top: c.top, left: c.left, bottom: c.bottom, right: c.right, opacity: c.opacity }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 40 + i * 10, repeat: Infinity, ease: 'linear' }} />
                    ))}
                    {[
                        { w: 80, h: 30, top: '15%', left: '20%' },
                        { w: 100, h: 38, top: '55%', left: '65%' },
                        { w: 60, h: 24, top: '75%', left: '15%' },
                        { w: 90, h: 34, top: '30%', left: '70%' },
                    ].map((p, i) => (
                        <motion.div key={i}
                            className="absolute bg-white/10 rounded-full border border-white/20"
                            style={{ width: p.w, height: p.h, top: p.top, left: p.left }}
                            animate={{ y: [0, -15, 0], rotate: [0, 8, 0] }}
                            transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.7 }} />
                    ))}
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-16">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30">
                            <Shield size={24} className="text-white" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-xl">MediVault</p>
                            <p className="text-emerald-300 text-xs">Health Manager</p>
                        </div>
                    </div>

                    <h1 className="text-4xl font-bold text-white leading-tight mb-4">
                        Your Health,<br />
                        <span className="text-emerald-300">Organized.</span>
                    </h1>
                    <p className="text-emerald-200 text-lg leading-relaxed mb-12">
                        Manage medicines, set reminders, and get AI-powered health insights — all in one place.
                    </p>

                    <div className="flex flex-col gap-4">
                        {features.map((f, i) => {
                            const Icon = f.icon
                            return (
                                <motion.div key={i}
                                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + i * 0.15 }}
                                    className="flex items-center gap-4 bg-white/10 border border-white/20 rounded-2xl p-4">
                                    <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                        <Icon size={20} className="text-emerald-300" />
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm">{f.label}</p>
                                        <p className="text-emerald-200 text-xs">{f.desc}</p>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </div>

                <p className="relative z-10 text-emerald-400 text-xs">© 2025 MediVault. All rights reserved.</p>
            </div>

            {/* Right panel */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12" style={{ background: '#ECFDF5' }}>
                <motion.div className="w-full max-w-md"
                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}>

                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2.5 mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #065F46, #10B981)' }}>
                            <Shield size={18} className="text-white" />
                        </div>
                        <span className="font-bold text-gray-900 text-lg">MediVault</span>
                    </div>

                    <div className="bg-white rounded-3xl p-8 shadow-xl" style={{ border: '1px solid #A7F3D0' }}>
                        <div className="mb-7">
                            <h2 className="text-3xl font-bold" style={{ color: '#064e3b' }}>Welcome back</h2>
                            <p className="text-gray-500 mt-2">Sign in to your MediVault account</p>
                        </div>

                        {error && (
                            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-5 text-sm">
                                <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-red-500 text-xs font-bold">!</span>
                                </div>
                                {error}
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{ color: '#065F46' }}>Username</label>
                                <input type="text" value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    placeholder="Enter your username" required
                                    className="w-full border-2 rounded-2xl px-4 py-3.5 text-sm font-medium focus:outline-none transition-all duration-200 placeholder:text-gray-400 bg-gray-50 focus:bg-white"
                                    style={{ borderColor: '#D1FAE5' }}
                                    onFocus={e => e.target.style.borderColor = '#10B981'}
                                    onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{ color: '#065F46' }}>Password</label>
                                <div className="relative">
                                    <input type={showPw ? 'text' : 'password'} value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Enter your password" required
                                        className="w-full border-2 rounded-2xl px-4 py-3.5 text-sm font-medium focus:outline-none transition-all duration-200 placeholder:text-gray-400 bg-gray-50 focus:bg-white pr-12"
                                        style={{ borderColor: '#D1FAE5' }}
                                        onFocus={e => e.target.style.borderColor = '#10B981'}
                                        onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
                                    <button type="button" onClick={() => setShowPw(!showPw)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition">
                                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <motion.button type="submit" disabled={loading}
                                className="w-full text-white py-3.5 rounded-2xl font-bold text-sm disabled:opacity-60 mt-2"
                                style={{ background: 'linear-gradient(135deg, #065F46, #10B981)', boxShadow: '0 6px 20px rgba(6, 95, 70, 0.3)' }}
                                whileHover={{ scale: 1.01, y: -2 }} whileTap={{ scale: 0.99 }}>
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block" />
                                        Signing in...
                                    </span>
                                ) : 'Sign In'}
                            </motion.button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-7">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-bold hover:opacity-80 transition" style={{ color: '#065F46' }}>Create one →</Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
