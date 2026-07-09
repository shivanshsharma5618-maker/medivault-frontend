import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, Sparkles, User } from 'lucide-react'
import Navbar from '../components/Navbar'
import api from '../services/api'

const GREEN = '#065F46'
const EMERALD = '#10B981'
const LIGHT = '#ECFDF5'
const BORDER = '#A7F3D0'

const SUGGESTIONS = [
    'What is Pantoprazole used for?',
    'Can I take this with food?',
    'What happens if I miss a dose?',
    'Can I take paracetamol with ibuprofen?',
    'What are common side effects of antibiotics?',
    'How should I store my medicines?',
]

export default function MedicineChat() {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Hello! I\'m your MediVault AI health assistant. I can answer questions about your medicines, side effects, dosage, interactions, and more.\n\nHow can I help you today? 💊' }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const bottomRef = useRef()
    const inputRef = useRef()

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, loading])

    const sendMessage = async (text) => {
        const msg = (text || input).trim()
        if (!msg || loading) return
        setMessages(prev => [...prev, { role: 'user', text: msg }])
        setInput('')
        setLoading(true)
        try {
            const res = await api.post('/api/ai/chat', { question: msg })
            setMessages(prev => [...prev, { role: 'assistant', text: res.data.answer }])
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, something went wrong. Please try again.', error: true }])
        } finally {
            setLoading(false)
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
    }

    const showSuggestions = messages.length === 1

    return (
        <div className="min-h-screen flex flex-col" style={{ background: LIGHT }}>
            <Navbar />

            <div className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">

                {/* Header */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
                            style={{ background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})`, boxShadow: '0 6px 20px rgba(6, 95, 70, 0.3)' }}>
                            <Bot size={26} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold" style={{ color: GREEN }}>AI Medicine Assistant</h2>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: EMERALD }} />
                                <p className="text-xs text-gray-400 font-medium">Online · Powered by Groq AI</p>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-2.5">
                        <Sparkles size={13} className="text-amber-500 flex-shrink-0" />
                        <p className="text-xs text-amber-700 font-medium">Always consult your doctor for personalized medical advice</p>
                    </div>
                </motion.div>

                {/* Chat window */}
                <div className="flex-1 bg-white rounded-2xl shadow-sm border p-5 overflow-y-auto flex flex-col gap-4 min-h-[400px] max-h-[520px]"
                    style={{ borderColor: BORDER }}>
                    <AnimatePresence initial={false}>
                        {messages.map((msg, i) => (
                            <motion.div key={i}
                                initial={{ opacity: 0, y: 12, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.25 }}
                                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm"
                                        style={{ background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})` }}>
                                        <Bot size={14} className="text-white" />
                                    </div>
                                )}

                                <div className={`max-w-[78%] px-4 py-3 rounded-3xl text-sm leading-relaxed whitespace-pre-wrap font-medium
                                    ${msg.role === 'user'
                                        ? 'text-white rounded-br-lg shadow-md'
                                        : msg.error
                                            ? 'bg-red-50 text-red-600 rounded-bl-lg border border-red-100'
                                            : 'rounded-bl-lg border'}`}
                                    style={msg.role === 'user'
                                        ? { background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})`, boxShadow: '0 4px 12px rgba(6, 95, 70, 0.25)' }
                                        : msg.error ? {} : { background: LIGHT, borderColor: BORDER, color: '#1F2937' }}>
                                    {msg.text}
                                </div>

                                {msg.role === 'user' && (
                                    <div className="w-8 h-8 rounded-2xl bg-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <User size={14} className="text-gray-500" />
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Typing indicator */}
                    <AnimatePresence>
                        {loading && (
                            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                                className="flex gap-3 justify-start">
                                <div className="w-8 h-8 rounded-2xl flex items-center justify-center flex-shrink-0"
                                    style={{ background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})` }}>
                                    <Bot size={14} className="text-white" />
                                </div>
                                <div className="px-5 py-4 rounded-3xl rounded-bl-lg flex items-center gap-1.5 border"
                                    style={{ background: LIGHT, borderColor: BORDER }}>
                                    {[0, 0.15, 0.3].map((d, i) => (
                                        <motion.div key={i}
                                            className="w-2 h-2 rounded-full"
                                            style={{ background: EMERALD }}
                                            animate={{ y: [0, -6, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: d }} />
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                </div>

                {/* Suggestion chips */}
                <AnimatePresence>
                    {showSuggestions && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="flex flex-wrap gap-2 justify-center">
                            {SUGGESTIONS.map((s, i) => (
                                <motion.button key={i} onClick={() => sendMessage(s)}
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.06 }}
                                    whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                    className="text-xs bg-white border-2 px-3.5 py-2 rounded-xl hover:bg-emerald-50 transition font-semibold shadow-sm"
                                    style={{ borderColor: BORDER, color: GREEN }}>
                                    {s}
                                </motion.button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Input */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3 bg-white rounded-2xl shadow-sm border-2 px-4 py-3 transition-all"
                    style={{ borderColor: BORDER }}>
                    <textarea ref={inputRef} value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKey}
                        placeholder="Ask about medicines, dosage, side effects…"
                        rows={1}
                        className="flex-1 resize-none text-sm font-medium text-gray-800 focus:outline-none leading-relaxed bg-transparent placeholder:text-gray-400" />
                    <motion.button onClick={() => sendMessage()}
                        disabled={!input.trim() || loading}
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        className="w-10 h-10 text-white rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity self-end"
                        style={{ background: `linear-gradient(135deg, ${GREEN}, ${EMERALD})`, boxShadow: '0 4px 12px rgba(6, 95, 70, 0.3)' }}>
                        <Send size={16} />
                    </motion.button>
                </motion.div>
            </div>
        </div>
    )
}
