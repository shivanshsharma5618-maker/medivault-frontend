import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ScanLine, Plus, Pencil, Trash2, Sparkles, Upload, X, AlertTriangle, Clock } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../services/api'

const GREEN = '#065F46'
const EMERALD = '#10B981'
const LIGHT = '#ECFDF5'
const BORDER = '#A7F3D0'

function Spinner({ className = 'h-4 w-4', color = 'border-white' }) {
    return (
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            className={`${className} border-2 ${color} border-t-transparent rounded-full inline-block flex-shrink-0`} />
    )
}

function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl border overflow-hidden animate-pulse shadow-sm" style={{ borderColor: BORDER }}>
            <div className="h-44 bg-emerald-50" />
            <div className="p-5">
                <div className="h-4 bg-emerald-50 rounded w-3/4 mb-2" />
                <div className="h-3 bg-emerald-50 rounded w-1/2 mb-4" />
                <div className="h-8 bg-emerald-50 rounded-xl" />
            </div>
        </div>
    )
}

const EMPTY = { name: '', dosage: '', manufacturer: '', expiryDate: '' }

function InputField({ label, value, onChange, type = 'text', placeholder, required }) {
    return (
        <div>
            {label && <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: GREEN }}>{label}</label>}
            <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
                className="w-full border-2 bg-gray-50 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none transition-all placeholder:text-gray-400 focus:bg-white"
                style={{ borderColor: '#D1FAE5' }}
                onFocus={e => e.target.style.borderColor = EMERALD}
                onBlur={e => e.target.style.borderColor = '#D1FAE5'} />
        </div>
    )
}

export default function Medicines() {
    const [medicines, setMedicines] = useState([])
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [loading, setLoading] = useState(true)
    const [showAdd, setShowAdd] = useState(false)
    const [editMed, setEditMed] = useState(null)
    const [form, setForm] = useState(EMPTY)
    const [error, setError] = useState('')
    const [scanning, setScanning] = useState(false)
    const [scanPreview, setScanPreview] = useState(null)
    const [scanForm, setScanForm] = useState(null)
    const [savingScan, setSavingScan] = useState(false)
    const [explainingId, setExplainingId] = useState(null)
    const [expandedId, setExpandedId] = useState(null)
    const [uploadingId, setUploadingId] = useState(null)
    const scanInputRef = useRef()

    const fetchMedicines = async () => {
        try {
            const params = {}
            if (search) params.search = search
            if (status) params.status = status
            const res = await api.get('/api/medicines', { params })
            setMedicines(res.data)
        } catch (err) { console.error(err) }
        finally { setLoading(false) }
    }

    useEffect(() => { fetchMedicines() }, [search, status])

    const handleAdd = async (e) => {
        e.preventDefault(); setError('')
        try { await api.post('/api/medicines', form); setForm(EMPTY); setShowAdd(false); fetchMedicines() }
        catch (err) { setError(err.response?.data?.error || 'Failed to add medicine') }
    }

    const handleEditSubmit = async (e) => {
        e.preventDefault(); setError('')
        try { await api.put(`/api/medicines/${editMed.id}`, form); setEditMed(null); setForm(EMPTY); fetchMedicines() }
        catch (err) { setError(err.response?.data?.error || 'Failed to update') }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this medicine?')) return
        try { await api.delete(`/api/medicines/${id}`); fetchMedicines() } catch (e) { console.error(e) }
    }

    const handleScanImage = async (file) => {
        if (!file) return
        setScanning(true); setScanPreview(URL.createObjectURL(file)); setScanForm(null)
        setShowAdd(false); setEditMed(null)
        try {
            const ph = await api.post('/api/medicines', { name: `scan_${Date.now()}`, dosage: '', manufacturer: '', expiryDate: '' })
            const fd = new FormData(); fd.append('file', file)
            const res = await api.post(`/api/medicines/${ph.data.id}/upload-image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
            setScanForm({ id: ph.data.id, imageUrl: res.data.imageUrl, name: res.data.name || '', dosage: res.data.dosage || '', manufacturer: res.data.manufacturer || '', expiryDate: res.data.expiryDate || '' })
        } catch { alert('Could not scan image. Please add manually.'); setScanPreview(null) }
        finally { setScanning(false); if (scanInputRef.current) scanInputRef.current.value = '' }
    }

    const handleScanSave = async (e) => {
        e.preventDefault(); setSavingScan(true)
        try { await api.put(`/api/medicines/${scanForm.id}`, scanForm); setScanForm(null); setScanPreview(null); fetchMedicines() }
        catch (err) { alert(err.response?.data?.error || 'Failed to save') }
        finally { setSavingScan(false) }
    }

    const handleScanCancel = async () => {
        if (scanForm?.id) { try { await api.delete(`/api/medicines/${scanForm.id}`) } catch (_) { } }
        setScanForm(null); setScanPreview(null)
        if (scanInputRef.current) scanInputRef.current.value = ''
    }

    const handleImageUpload = async (id, file) => {
        if (!file) return; setUploadingId(id)
        try {
            const fd = new FormData(); fd.append('file', file)
            const res = await api.post(`/api/medicines/${id}/upload-image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
            setMedicines(prev => prev.map(m => m.id === id ? res.data : m))
        } catch { alert('Image upload failed.') }
        finally { setUploadingId(null) }
    }

    const handleExplain = async (medicine) => {
        if (medicine.aiExplanation) { setExpandedId(expandedId === medicine.id ? null : medicine.id); return }
        setExplainingId(medicine.id)
        try {
            const res = await api.post(`/api/medicines/${medicine.id}/explain`)
            setMedicines(prev => prev.map(m => m.id === medicine.id ? res.data : m))
            setExpandedId(medicine.id)
        } catch { alert('Failed to generate explanation.') }
        finally { setExplainingId(null) }
    }

    const daysUntilExpiry = (date) => date ? Math.ceil((new Date(date) - new Date()) / 86400000) : null

    const btnStyle = {
        background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})`,
        boxShadow: '0 4px 14px rgba(6, 95, 70, 0.25)'
    }

    const FormPanel = ({ title, onSubmit, onCancel, submitLabel }) => (
        <motion.div initial={{ opacity: 0, y: -16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }} transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-6" style={{ border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-lg" style={{ color: GREEN }}>{title}</h3>
                <button onClick={onCancel} className="p-2 hover:bg-emerald-50 rounded-xl transition text-gray-400 hover:text-emerald-700">
                    <X size={18} />
                </button>
            </div>
            {error && <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2.5 rounded-xl border border-red-100">{error}</p>}
            <form onSubmit={onSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                    <InputField label="Medicine Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Pantoprazole" required />
                    <InputField label="Dosage" value={form.dosage} onChange={e => setForm(p => ({ ...p, dosage: e.target.value }))} placeholder="e.g. 20mg" />
                    <InputField label="Manufacturer" value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} placeholder="e.g. GSK" />
                    <InputField label="Expiry Date" type="date" value={form.expiryDate} onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value }))} />
                </div>
                <div className="flex gap-3 justify-center">
                    <motion.button type="submit" whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                        className="text-white px-7 py-3 rounded-xl font-bold text-sm"
                        style={btnStyle}>
                        {submitLabel}
                    </motion.button>
                    <button type="button" onClick={onCancel}
                        className="px-7 py-3 rounded-xl border-2 text-gray-600 hover:bg-gray-50 transition font-semibold text-sm"
                        style={{ borderColor: '#D1FAE5' }}>
                        Cancel
                    </button>
                </div>
            </form>
        </motion.div>
    )

    return (
        <div className="min-h-screen" style={{ background: LIGHT }}>
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl font-bold" style={{ color: GREEN }}>Medicine Cabinet</h2>
                        <p className="text-gray-400 text-sm mt-1">
                            {medicines.length} medicine{medicines.length !== 1 ? 's' : ''} stored
                        </p>
                    </div>
                    <div className="flex gap-3 flex-wrap justify-end">
                        <motion.label whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.97 }}
                            className="flex items-center gap-2 bg-white border-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-all shadow-sm"
                            style={{ borderColor: EMERALD, color: GREEN }}>
                            <ScanLine size={16} /> Scan Label
                            <input ref={scanInputRef} type="file" accept="image/*" className="hidden"
                                onChange={e => handleScanImage(e.target.files[0])} />
                        </motion.label>
                        <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }}
                            onClick={() => { setShowAdd(!showAdd); setEditMed(null); setScanForm(null) }}
                            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg"
                            style={btnStyle}>
                            <Plus size={16} /> Add Medicine
                        </motion.button>
                    </div>
                </motion.div>

                {/* Scan panel */}
                <AnimatePresence>
                    {(scanning || scanForm) && (
                        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
                            className="bg-white rounded-2xl shadow-lg p-6 mb-6" style={{ border: `2px solid ${BORDER}` }}>
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-11 h-11 rounded-2xl flex items-center justify-center border" style={{ background: LIGHT, borderColor: BORDER }}>
                                    <ScanLine size={20} style={{ color: GREEN }} />
                                </div>
                                <div>
                                    <h3 className="font-bold" style={{ color: GREEN }}>{scanning ? 'Reading label…' : 'Review Scanned Details'}</h3>
                                    <p className="text-xs text-gray-400">{scanning ? 'OCR is extracting medicine information' : 'Auto-filled from the image — edit if needed'}</p>
                                </div>
                            </div>
                            {scanning ? (
                                <div className="flex flex-col items-center py-12 gap-4">
                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                                        className="w-14 h-14 border-4 border-emerald-100 border-t-emerald-600 rounded-full" />
                                    <p className="text-sm font-semibold" style={{ color: GREEN }}>Extracting medicine info via OCR…</p>
                                    {scanPreview && <img src={scanPreview} alt="preview" className="h-36 object-contain rounded-2xl opacity-60 border border-emerald-100 mt-2" />}
                                </div>
                            ) : scanForm && (
                                <form onSubmit={handleScanSave}>
                                    <div className="flex gap-6 mb-5 flex-col sm:flex-row">
                                        {scanForm.imageUrl && (
                                            <img src={scanForm.imageUrl} alt="scanned"
                                                className="w-full sm:w-44 h-44 object-cover rounded-2xl flex-shrink-0 border border-emerald-100 shadow-sm" />
                                        )}
                                        <div className="flex-1">
                                            <div className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 mb-4" style={{ background: LIGHT, border: `1px solid ${BORDER}` }}>
                                                <Sparkles size={13} style={{ color: EMERALD }} />
                                                <span className="text-xs font-bold" style={{ color: GREEN }}>Auto-filled from image</span>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {['name', 'dosage', 'manufacturer'].map(k => (
                                                    <InputField key={k} label={k.charAt(0).toUpperCase() + k.slice(1)}
                                                        value={scanForm[k]} onChange={e => setScanForm(f => ({ ...f, [k]: e.target.value }))}
                                                        placeholder={k.charAt(0).toUpperCase() + k.slice(1)} />
                                                ))}
                                                <InputField label="Expiry Date" type="date" value={scanForm.expiryDate}
                                                    onChange={e => setScanForm(f => ({ ...f, expiryDate: e.target.value }))} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 justify-center">
                                        <motion.button type="submit" disabled={savingScan}
                                            whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                                            className="text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-60"
                                            style={btnStyle}>
                                            {savingScan && <Spinner className="h-3.5 w-3.5" />} Save Medicine
                                        </motion.button>
                                        <button type="button" onClick={handleScanCancel}
                                            className="px-6 py-3 rounded-xl border-2 text-gray-600 hover:bg-gray-50 transition font-semibold text-sm"
                                            style={{ borderColor: '#D1FAE5' }}>
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {showAdd && <FormPanel title="Add New Medicine" onSubmit={handleAdd} onCancel={() => setShowAdd(false)} submitLabel="Add Medicine" />}
                    {editMed && <FormPanel title="Edit Medicine" onSubmit={handleEditSubmit} onCancel={() => setEditMed(null)} submitLabel="Save Changes" />}
                </AnimatePresence>

                {/* Search + filter */}
                <div className="flex gap-3 mb-6 flex-col sm:flex-row">
                    <div className="flex-1 relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input type="text" placeholder="Search medicines by name…" value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full border-2 bg-white rounded-xl pl-11 pr-4 py-3 text-sm font-medium focus:outline-none transition shadow-sm"
                            style={{ borderColor: BORDER }}
                            onFocus={e => e.target.style.borderColor = EMERALD}
                            onBlur={e => e.target.style.borderColor = BORDER} />
                    </div>
                    <select value={status} onChange={e => setStatus(e.target.value)}
                        className="border-2 bg-white rounded-xl px-4 py-3 text-sm font-medium focus:outline-none transition shadow-sm"
                        style={{ borderColor: BORDER, color: GREEN }}>
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="EXPIRED">Expired</option>
                    </select>
                </div>

                {/* Cards grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : medicines.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center py-28 bg-white rounded-2xl shadow-sm" style={{ border: `1px solid ${BORDER}` }}>
                        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
                            <span className="text-7xl">💊</span>
                        </motion.div>
                        <p className="font-bold text-lg mt-6" style={{ color: GREEN }}>No medicines found</p>
                        <p className="text-gray-400 text-sm mt-2 mb-6">Add your first medicine or scan a label to get started</p>
                        <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                            onClick={() => setShowAdd(true)}
                            className="text-white px-7 py-3 rounded-xl font-bold text-sm shadow-md"
                            style={btnStyle}>
                            + Add Medicine
                        </motion.button>
                    </motion.div>
                ) : (
                    <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
                        initial="hidden" animate="show"
                        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
                        {medicines.map(medicine => {
                            const days = daysUntilExpiry(medicine.expiryDate)
                            const expiringSoon = days !== null && days <= 30 && days > 0
                            const expired = medicine.status === 'EXPIRED'
                            return (
                                <motion.div key={medicine.id}
                                    variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                                    whileHover={{ y: -5 }}
                                    className="bg-white rounded-2xl border overflow-hidden flex flex-col shadow-sm hover:shadow-xl transition-all duration-300"
                                    style={{ borderColor: expired ? '#FECACA' : expiringSoon ? '#FDE68A' : BORDER }}>

                                    {/* Image */}
                                    <div className="relative h-44 overflow-hidden">
                                        {medicine.imageUrl ? (
                                            <motion.img src={medicine.imageUrl} alt={medicine.name}
                                                className="w-full h-full object-cover"
                                                whileHover={{ scale: 1.06 }} transition={{ duration: 0.4 }} />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ECFDF5, #D1FAE5)' }}>
                                                <motion.span animate={{ rotate: [0, 6, -6, 0] }} transition={{ duration: 4, repeat: Infinity }}>
                                                    <span className="text-6xl opacity-40">💊</span>
                                                </motion.span>
                                            </div>
                                        )}
                                        <div className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm
                                            ${expired ? 'bg-red-500/90 text-white' : 'bg-emerald-500/90 text-white'}`}>
                                            {medicine.status}
                                        </div>
                                        {expiringSoon && (
                                            <motion.div animate={{ opacity: [1, 0.7, 1] }} transition={{ duration: 2, repeat: Infinity }}
                                                className="absolute top-3 left-3 flex items-center gap-1 bg-amber-400/90 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full">
                                                <Clock size={10} /> {days}d
                                            </motion.div>
                                        )}
                                    </div>

                                    <div className="p-4 flex flex-col gap-3 flex-1">
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-sm leading-snug">{medicine.name}</h3>
                                            <p className="text-xs text-gray-400 mt-0.5 font-medium">
                                                {medicine.dosage || '—'} · {medicine.manufacturer || '—'}
                                            </p>
                                            {medicine.expiryDate && (
                                                <p className="text-xs text-gray-400 mt-0.5">Exp: {medicine.expiryDate}</p>
                                            )}
                                        </div>

                                        {expired && (
                                            <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2 text-xs text-red-600 font-semibold">
                                                <AlertTriangle size={12} /> Expired
                                            </div>
                                        )}

                                        <AnimatePresence>
                                            {expandedId === medicine.id && medicine.aiExplanation && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }}
                                                    className="overflow-hidden">
                                                    <div className="rounded-xl p-3" style={{ background: LIGHT, border: `1px solid ${BORDER}` }}>
                                                        <div className="flex items-center gap-1.5 mb-2">
                                                            <Sparkles size={12} style={{ color: EMERALD }} />
                                                            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: GREEN }}>AI Summary</span>
                                                        </div>
                                                        <p className="text-xs text-gray-700 leading-relaxed">{medicine.aiExplanation}</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        <label className={`flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-dashed text-xs cursor-pointer transition font-semibold
                                            ${uploadingId === medicine.id ? 'border-gray-100 text-gray-300 cursor-not-allowed' : 'border-emerald-200 text-emerald-600 hover:border-emerald-400 hover:bg-emerald-50'}`}>
                                            {uploadingId === medicine.id
                                                ? <><Spinner className="h-3 w-3" color="border-gray-300" /> Uploading…</>
                                                : <><Upload size={12} />{medicine.imageUrl ? 'Replace Image' : 'Upload Image'}</>}
                                            <input type="file" accept="image/*" className="hidden"
                                                disabled={!!uploadingId}
                                                onChange={e => handleImageUpload(medicine.id, e.target.files[0])} />
                                        </label>

                                        {/* Actions */}
                                        <div className="flex gap-2 mt-auto">
                                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                                                onClick={() => handleExplain(medicine)} disabled={explainingId === medicine.id}
                                                className={`flex-1 py-2 rounded-xl text-xs font-bold border-2 transition flex items-center justify-center gap-1
                                                    ${expandedId === medicine.id && medicine.aiExplanation
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'text-emerald-700 hover:bg-emerald-50'}
                                                    ${explainingId === medicine.id ? 'opacity-60 cursor-not-allowed' : ''}`}
                                                style={{ borderColor: BORDER }}>
                                                {explainingId === medicine.id
                                                    ? <><Spinner className="h-3 w-3" color="border-emerald-500" /> Thinking…</>
                                                    : <><Sparkles size={11} />{expandedId === medicine.id && medicine.aiExplanation ? 'Hide' : 'AI'}</>}
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                                                onClick={() => {
                                                    setEditMed(medicine)
                                                    setForm({ name: medicine.name, dosage: medicine.dosage || '', manufacturer: medicine.manufacturer || '', expiryDate: medicine.expiryDate || '' })
                                                    setShowAdd(false); setScanForm(null)
                                                }}
                                                className="flex-1 text-gray-600 border-2 border-gray-100 py-2 rounded-xl text-xs font-bold hover:bg-gray-50 hover:border-gray-200 transition flex items-center justify-center gap-1">
                                                <Pencil size={11} /> Edit
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                                                onClick={() => handleDelete(medicine.id)}
                                                className="flex-1 text-red-500 border-2 border-red-100 py-2 rounded-xl text-xs font-bold hover:bg-red-50 hover:border-red-200 transition flex items-center justify-center gap-1">
                                                <Trash2 size={11} /> Del
                                            </motion.button>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}
            </div>
        </div>
    )
}
