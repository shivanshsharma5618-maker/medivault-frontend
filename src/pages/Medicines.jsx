import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function Medicines() {
    const [medicines, setMedicines] = useState([])
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editMedicine, setEditMedicine] = useState(null)
    const [form, setForm] = useState({ name: '', dosage: '', manufacturer: '', expiryDate: '' })
    const [error, setError] = useState('')
    const { logout } = useAuth()
    const navigate = useNavigate()

    const fetchMedicines = async () => {
        try {
            const params = {}
            if (search) params.search = search
            if (status) params.status = status
            const res = await api.get('/api/medicines', { params })
            setMedicines(res.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMedicines()
    }, [search, status])

    const handleAddSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            await api.post('/api/medicines', form)
            setForm({ name: '', dosage: '', manufacturer: '', expiryDate: '' })
            setShowAddForm(false)
            fetchMedicines()
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add medicine')
        }
    }

    const handleEditSubmit = async (e) => {
        e.preventDefault()
        setError('')
        try {
            await api.put(`/api/medicines/${editMedicine.id}`, form)
            setEditMedicine(null)
            setForm({ name: '', dosage: '', manufacturer: '', expiryDate: '' })
            fetchMedicines()
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update medicine')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this medicine?')) return
        try {
            await api.delete(`/api/medicines/${id}`)
            fetchMedicines()
        } catch (err) {
            console.error(err)
        }
    }

    const handleEditClick = (medicine) => {
        setEditMedicine(medicine)
        setForm({
            name: medicine.name,
            dosage: medicine.dosage || '',
            manufacturer: medicine.manufacturer || '',
            expiryDate: medicine.expiryDate || ''
        })
        setShowAddForm(false)
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-blue-50">

            {/* Navbar */}
            <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">MediVault</h1>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="text-blue-600 text-sm hover:underline">
                        Dashboard
                    </button>
                    <button
                        onClick={handleLogout}
                        className="text-red-500 text-sm hover:underline">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-5xl mx-auto p-8">

                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">My Medicine Cabinet</h2>
                    <button
                        onClick={() => { setShowAddForm(!showAddForm); setEditMedicine(null) }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition">
                        + Add Medicine
                    </button>
                </div>

                {/* Add Form */}
                {showAddForm && (
                    <div className="bg-white rounded-2xl shadow p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Add New Medicine</h3>
                        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                        <form onSubmit={handleAddSubmit} className="grid grid-cols-2 gap-4">
                            <input name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="Medicine name *" required
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="dosage" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })}
                                placeholder="Dosage (e.g. 500mg)"
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="manufacturer" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })}
                                placeholder="Manufacturer"
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="expiryDate" type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <div className="col-span-2 flex gap-3">
                                <button type="submit"
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                                    Add Medicine
                                </button>
                                <button type="button" onClick={() => setShowAddForm(false)}
                                    className="text-gray-500 px-6 py-2 rounded-lg border hover:bg-gray-50 transition">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Edit Form */}
                {editMedicine && (
                    <div className="bg-white rounded-2xl shadow p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-700 mb-4">Edit Medicine</h3>
                        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                        <form onSubmit={handleEditSubmit} className="grid grid-cols-2 gap-4">
                            <input name="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="Medicine name *" required
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="dosage" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })}
                                placeholder="Dosage (e.g. 500mg)"
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="manufacturer" value={form.manufacturer} onChange={e => setForm({ ...form, manufacturer: e.target.value })}
                                placeholder="Manufacturer"
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <input name="expiryDate" type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                                className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                            <div className="col-span-2 flex gap-3">
                                <button type="submit"
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition">
                                    Save Changes
                                </button>
                                <button type="button" onClick={() => setEditMedicine(null)}
                                    className="text-gray-500 px-6 py-2 rounded-lg border hover:bg-gray-50 transition">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Search and Filter */}
                <div className="flex gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search medicines..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="EXPIRED">Expired</option>
                    </select>
                </div>

                {/* Medicine List */}
                {loading ? (
                    <p className="text-gray-500">Loading...</p>
                ) : medicines.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <p className="text-lg">No medicines found</p>
                        <p className="text-sm mt-1">Add your first medicine using the button above</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {medicines.map(medicine => (
                            <div key={medicine.id} className="bg-white rounded-2xl shadow p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-gray-800">{medicine.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1">{medicine.dosage || 'No dosage'}</p>
                                        <p className="text-sm text-gray-500">{medicine.manufacturer || 'No manufacturer'}</p>
                                        <p className="text-sm text-gray-500">
                                            Expires: {medicine.expiryDate || 'Not set'}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${medicine.status === 'ACTIVE'
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-red-100 text-red-600'
                                        }`}>
                                        {medicine.status}
                                    </span>
                                </div>
                                {medicine.imageUrl && (
                                    <img src={medicine.imageUrl} alt={medicine.name}
                                        className="mt-3 w-full h-32 object-cover rounded-lg" />
                                )}
                                <div className="flex gap-2 mt-4">
                                    <button onClick={() => handleEditClick(medicine)}
                                        className="flex-1 text-blue-600 border border-blue-600 py-1 rounded-lg text-sm hover:bg-blue-50 transition">
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(medicine.id)}
                                        className="flex-1 text-red-500 border border-red-500 py-1 rounded-lg text-sm hover:bg-red-50 transition">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Medicines
