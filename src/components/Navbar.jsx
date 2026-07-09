import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, Pill, Bell, Bot, LogOut, Menu, X, Shield } from 'lucide-react'

const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/medicines', label: 'Medicines', icon: Pill },
    { to: '/reminders', label: 'Reminders', icon: Bell },
    { to: '/chat', label: 'AI Chat', icon: Bot },
]

export default function Navbar() {
    const navigate = useNavigate()
    const location = useLocation()
    const { username, logout } = useAuth()
    const [menuOpen, setMenuOpen] = useState(false)

    const handleLogout = () => { logout(); navigate('/login') }

    return (
        <nav style={{ background: 'linear-gradient(135deg, #064e3b, #065F46)', backdropFilter: 'blur(12px)' }}
            className="sticky top-0 z-50 shadow-lg shadow-emerald-900/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <motion.button onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-3 flex-shrink-0"
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center border border-white/30 shadow-md">
                            <Shield size={18} className="text-white" />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="font-bold text-white text-base tracking-tight">MediVault</span>
                            <span className="text-[10px] text-emerald-300 font-medium tracking-wide">Health Manager</span>
                        </div>
                    </motion.button>

                    {/* Desktop links */}
                    <div className="hidden md:flex items-center gap-1">
                        {links.map(link => {
                            const active = location.pathname === link.to
                            const Icon = link.icon
                            return (
                                <motion.button key={link.to} onClick={() => navigate(link.to)}
                                    className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200
                                        ${active ? 'text-white bg-white/20 shadow-sm' : 'text-emerald-200 hover:text-white hover:bg-white/10'}`}
                                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                                    <Icon size={15} className="flex-shrink-0" />
                                    <span>{link.label}</span>
                                </motion.button>
                            )
                        })}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        <div className="hidden md:flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-3 py-1.5">
                            <div className="w-6 h-6 bg-emerald-400 rounded-lg flex items-center justify-center shadow-sm">
                                <span className="text-white text-xs font-bold">{username?.charAt(0).toUpperCase()}</span>
                            </div>
                            <span className="text-sm font-semibold text-white">{username}</span>
                        </div>
                        <motion.button onClick={handleLogout}
                            className="hidden md:flex items-center gap-1.5 text-sm text-red-300 hover:text-white font-semibold px-3 py-2 rounded-xl hover:bg-red-500/30 transition-all"
                            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                            <LogOut size={15} />
                            <span>Logout</span>
                        </motion.button>

                        {/* Mobile menu button */}
                        <motion.button onClick={() => setMenuOpen(!menuOpen)}
                            className="md:hidden p-2 rounded-xl hover:bg-white/10 text-white"
                            whileTap={{ scale: 0.95 }}>
                            {menuOpen ? <X size={20} /> : <Menu size={20} />}
                        </motion.button>
                    </div>
                </div>

                {/* Mobile menu */}
                <AnimatePresence>
                    {menuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden border-t border-white/10 py-3 flex flex-col gap-1 overflow-hidden">
                            {links.map(link => {
                                const Icon = link.icon
                                const active = location.pathname === link.to
                                return (
                                    <button key={link.to} onClick={() => { navigate(link.to); setMenuOpen(false) }}
                                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition
                                            ${active ? 'bg-white/20 text-white' : 'text-emerald-200 hover:bg-white/10 hover:text-white'}`}>
                                        <Icon size={16} />
                                        {link.label}
                                    </button>
                                )
                            })}
                            <button onClick={handleLogout}
                                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-300 hover:bg-red-500/20 transition mt-1">
                                <LogOut size={16} />
                                Logout
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </nav>
    )
}
