import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function Dashboard() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const { username, logout } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        api.get('/api/dashboard')
            .then(res => setStats(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false))
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    if (loading) return (
        <div className="min-h-screen bg-blue-50 flex items-center justify-center">
            <p className="text-gray-500">Loading...</p>
        </div>
    )

    return (
        <div className="min-h-screen bg-blue-50">

            {/* Navbar */}
            <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">MediVault</h1>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600 text-sm">Hello, {username}</span>
                    <button
                        onClick={() => navigate('/medicines')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition">
                        My Medicines
                    </button>
                    <button
                        onClick={handleLogout}
                        className="text-red-500 text-sm hover:underline">
                        Logout
                    </button>
                </div>
            </nav>

            {/* Content */}
            <div className="max-w-4xl mx-auto p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <StatCard label="Total Medicines" value={stats?.totalMedicines} color="blue" />
                    <StatCard label="Active Medicines" value={stats?.activeMedicines} color="green" />
                    <StatCard label="Expired Medicines" value={stats?.expiredMedicines} color="red" />
                    <StatCard label="Expiring Soon" value={stats?.expiringWithin30Days} color="yellow" />
                    <StatCard label="Total Reminders" value={stats?.totalReminders} color="purple" />
                    <StatCard label="Active Reminders" value={stats?.activeReminders} color="indigo" />
                </div>
            </div>
        </div>
    )
}

function StatCard({ label, value, color }) {
    const colors = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        red: 'bg-red-50 text-red-600',
        yellow: 'bg-yellow-50 text-yellow-600',
        purple: 'bg-purple-50 text-purple-600',
        indigo: 'bg-indigo-50 text-indigo-600',
    }

    return (
        <div className="bg-white rounded-2xl shadow p-6">
            <p className="text-gray-500 text-sm">{label}</p>
            <p className={`text-4xl font-bold mt-2 ${colors[color]?.split(' ')[1]}`}>
                {value ?? 0}
            </p>
        </div>
    )
}

export default Dashboard
