import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, CheckCircle } from 'lucide-react'
import api from '../services/api'

const perks = ['Free forever', 'No credit card needed', 'AI-powered insights', 'Secure & private']

export default function Register() {
    const [form, setForm] = useState({ username: '', email: '', password: '' })
    const [showPw, setShowPw] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault(); setError(''); setLoading(true)
        try {
            await api.post('/api/auth/register', form)
            navigate('/login')
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Please try again.')
        } finally { setLoading(false) }
    }

    const fields = [
        { label: 'Username', name: 'username', type: 'text', placeholder: 'Choose a username' },
        { label: 'Email Address', name: 'email', type: 'email', placeholder: 'your@email.com' },
    ]

    const inputStyle = { borderColor: '#D1FAE5' }
    const inputFocus = e => e.target.style.borderColor = '#10B981'
    const inputBlur = e => e.target.style.borderColor = '#D1FAE5'

    return (
        <div className="min-h-screen flex">
            {/* Left */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-center p-12"
                style={{ background: 'linear-gradient(145deg, #064e3b 0%, #065F46 50%, #047857 100%)' }}>
                <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at top right, rgba(255,255,255,0.07) 0%, transparent 60%)' }} />
                {[{ w: 350, h: 350, top: '-15%', right: '-10%' }, { w: 250, h: 250, bottom: '5%', left: '-5%' }, { w: 150, h: 150, top: '45%', right: '20%' }].map((c, i) => (
                    <motion.div key={i} className="absolute rounded-full border border-white/10"
                        style={{ width: c.w, height: c.h, top: c.top, right: c.right, bottom: c.bottom, left: c.left }}
                        animate={{ rotate: 360 }} transition={{ duration: 35 + i * 8, repeat: Infinity, ease: 'linear' }} />
                ))}

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-12">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30">
                            <Shield size={24} className="text-white" />
                        </div>
                        <div>
                            <p className="text-white font-bold text-xl">MediVault</p>
                            <p className="text-emerald-300 text-xs">Health Manager</p>
                        </div>
                    </div>

                    <h1 className="text-4xl font-bold text-white leading-tight mb-4">
                        Start your health<br /><span className="text-emerald-300">journey today.</span>
                    </h1>
                    <p className="text-emerald-200 mb-10 leading-relaxed">
                        Join thousands of users who trust MediVault to manage their medicines and health data.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                        {perks.map((p, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="flex items-center gap-2.5 bg-white/10 border border-white/20 rounded-xl px-4 py-3">
                                <CheckCircle size={15} className="text-emerald-300 flex-shrink-0" />
                                <span className="text-white text-sm font-medium">{p}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12" style={{ background: '#ECFDF5' }}>
                <motion.div className="w-full max-w-md"
                    initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

                    <div className="lg:hidden flex items-center gap-2.5 mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #065F46, #10B981)' }}>
                            <Shield size={18} className="text-white" />
                        </div>
                        <span className="font-bold text-gray-900 text-lg">MediVault</span>
                    </div>

                    <div className="bg-white rounded-3xl p-8 shadow-xl" style={{ border: '1px solid #A7F3D0' }}>
                        <div className="mb-7">
                            <h2 className="text-3xl font-bold" style={{ color: '#064e3b' }}>Create account</h2>
                            <p className="text-gray-500 mt-2">Get started with MediVault for free</p>
                        </div>

                        {error && (
                            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-5 text-sm">
                                <span className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-red-500">!</span>
                                {error}
                            </motion.div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {fields.map((f, i) => (
                                <motion.div key={f.name} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 + i * 0.1 }}>
                                    <label className="block text-sm font-semibold mb-2" style={{ color: '#065F46' }}>{f.label}</label>
                                    <input type={f.type} name={f.name} value={form[f.name]}
                                        onChange={handleChange} placeholder={f.placeholder} required
                                        className="w-full border-2 bg-gray-50 rounded-2xl px-4 py-3.5 text-sm font-medium focus:outline-none transition-all duration-200 placeholder:text-gray-400 focus:bg-white"
                                        style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                                </motion.div>
                            ))}
                            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                                <label className="block text-sm font-semibold mb-2" style={{ color: '#065F46' }}>Password</label>
                                <div className="relative">
                                    <input type={showPw ? 'text' : 'password'} name="password"
                                        value={form.password} onChange={handleChange}
                                        placeholder="At least 8 characters" required
                                        className="w-full border-2 bg-gray-50 rounded-2xl px-4 py-3.5 text-sm font-medium focus:outline-none transition-all duration-200 placeholder:text-gray-400 pr-12 focus:bg-white"
                                        style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
                                    <button type="button" onClick={() => setShowPw(!showPw)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-600 transition">
                                        {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </motion.div>

                            <motion.button type="submit" disabled={loading}
                                className="w-full text-white py-3.5 rounded-2xl font-bold text-sm disabled:opacity-60 mt-2"
                                style={{ background: 'linear-gradient(135deg, #065F46, #10B981)', boxShadow: '0 6px 20px rgba(6, 95, 70, 0.3)' }}
                                whileHover={{ scale: 1.01, y: -2 }} whileTap={{ scale: 0.99 }}>
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block" />
                                        Creating account...
                                    </span>
                                ) : 'Create Account'}
                            </motion.button>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-7">
                            Already have an account?{' '}
                            <Link to="/login" className="font-bold hover:opacity-80 transition" style={{ color: '#065F46' }}>Sign in →</Link>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
