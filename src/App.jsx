import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useEffect } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Medicines from './pages/Medicines'
import Reminders from './pages/Reminders'
import MedicineChat from './pages/MedicineChat'
import api from './services/api'

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" />
}

// Requests browser notification permission and polls for due reminders
// and medicines that are expired or expiring soon
function NotificationWatcher() {
  const { token } = useAuth()

  useEffect(() => {
    if (!token) return
    if (!('Notification' in window)) return

    // Ask for permission once
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }

    // Only notify once per medicine per day, so a 60s poll doesn't spam repeats
    const alreadyNotifiedToday = (key) => {
      const today = new Date().toDateString()
      return localStorage.getItem(key) === today
    }
    const markNotifiedToday = (key) => {
      localStorage.setItem(key, new Date().toDateString())
    }

    // Poll every 60 seconds — check reminders due within current minute
    const checkReminders = async () => {
      if (Notification.permission !== 'granted') return
      try {
        const res = await api.get('/api/reminders/due')
        res.data.forEach(reminder => {
          new Notification(`💊 MediVault Reminder`, {
            body: `Time to take ${reminder.medicineName}`,
            icon: '/favicon.ico'
          })
        })
      } catch (_) { }
    }

    // Poll every 60 seconds — check for expired / soon-to-expire medicines
    const checkExpiry = async () => {
      if (Notification.permission !== 'granted') return
      try {
        const res = await api.get('/api/medicines/expiry-alerts')
        res.data.forEach(medicine => {
          const key = `medivault_notified_expiry_${medicine.id}`
          if (alreadyNotifiedToday(key)) return

          const isExpired = medicine.status === 'EXPIRED'
          new Notification(isExpired ? `⚠️ MediVault: Medicine Expired` : `⏰ MediVault: Expiring Soon`, {
            body: isExpired
              ? `${medicine.name} has expired.`
              : `${medicine.name} expires on ${medicine.expiryDate}.`,
            icon: '/favicon.ico'
          })
          markNotifiedToday(key)
        })
      } catch (_) { }
    }

    const check = () => { checkReminders(); checkExpiry() }

    check()
    const interval = setInterval(check, 60000)
    return () => clearInterval(interval)
  }, [token])

  return null
}

function AppRoutes() {
  return (
    <>
      <NotificationWatcher />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/medicines" element={<ProtectedRoute><Medicines /></ProtectedRoute>} />
        <Route path="/reminders" element={<ProtectedRoute><Reminders /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><MedicineChat /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App
