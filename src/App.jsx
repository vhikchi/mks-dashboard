import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
    Calendar, ChevronLeft, ChevronRight, RefreshCw, Settings, X, 
    AlertTriangle, Info, Moon, Sun, FileDown, Loader2, Filter, 
    CalendarDays, Clock, Menu, ClipboardList, Search, 
    Trash2, Plus, CheckSquare, Square, UploadCloud, LayoutList, FileText, User, Users, DollarSign, 
    Package, Factory, Layers, ChevronDown, EyeOff, Calculator, LogIn, Lock, Briefcase, Activity, UserCog, Save, Shield, Edit, UserPlus, Check, FileSignature, Coins, FileCheck, Printer, LogOut, MoreHorizontal, Sparkles, BarChart3, MessageSquare, Send, Bot, FileSpreadsheet, ListFilter, Key
} from 'lucide-react';

// --- API KEY GEMINI ---
const apiKey = ""; // API Key akan diisi oleh environment saat runtime

// --- STYLES INJECTION (MODERN FONT & SCROLLBAR) ---
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

    :root {
      --font-sans: 'Inter', sans-serif;
    }

    body {
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #475569; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    
    /* Hide number input arrows */
    input[type=number]::-webkit-inner-spin-button, 
    input[type=number]::-webkit-outer-spin-button { 
      -webkit-appearance: none; 
      margin: 0; 
    }
    
    /* Smooth transitions & Animations */
    .transition-all-300 { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
    .animate-fade-in { animation: fadeIn 0.4s ease-out; }
    .animate-slide-in { animation: slideIn 0.3s ease-out; }
    .animate-pop { animation: pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
    
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideIn { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    @keyframes pop { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }

    .glass-panel {
        background: rgba(255, 255, 255, 0.7);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
    }
    .dark .glass-panel {
        background: rgba(30, 41, 59, 0.7);
    }
    
    /* Markdown-like styling for AI response */
    .ai-response ul { list-style-type: disc; padding-left: 1.2em; margin-bottom: 0.5em; }
    .ai-response ol { list-style-type: decimal; padding-left: 1.2em; margin-bottom: 0.5em; }
    .ai-response li { margin-bottom: 0.2em; }
    .ai-response strong { font-weight: 600; color: #4f46e5; }
    .dark .ai-response strong { color: #818cf8; }
  `}</style>
);

// --- UTILITY COMPONENT: AUTO-RESIZE TEXTAREA ---
const AutoResizeTextarea = ({ value, onChange, className, readOnly }) => {
    const textareaRef = useRef(null);

    useEffect(() => {
        if (textareaRef.current) {
            // Reset height to shrink if needed, then set to scrollHeight
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
        }
    }, [value]);

    return (
        <textarea
            ref={textareaRef}
            className={className}
            value={value}
            onChange={onChange}
            readOnly={readOnly}
            rows={1}
            style={{ overflow: 'hidden' }}
        />
    );
};

// --- EXPORT MODAL COMPONENT ---
const ExportModal = ({ isOpen, onClose, columns, onExportPDF, onExportExcel }) => {
    const [selectedCols, setSelectedCols] = useState(columns.map(c => c.key));

    // Update selectedCols whenever columns prop changes
    useEffect(() => {
        if (isOpen) {
            setSelectedCols(columns.map(c => c.key));
        }
    }, [isOpen, columns]);

    if (!isOpen) return null;

    const toggleCol = (key) => {
        if (selectedCols.includes(key)) {
            setSelectedCols(selectedCols.filter(k => k !== key));
        } else {
            setSelectedCols([...selectedCols, key]);
        }
    };

    const toggleAll = () => {
        if (selectedCols.length === columns.length) setSelectedCols([]);
        else setSelectedCols(columns.map(c => c.key));
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <Card className="max-w-md w-full p-6 shadow-2xl border-t-4 border-t-indigo-500 flex flex-col max-h-[85vh]">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"><FileDown className="w-5 h-5 text-indigo-500"/> Eksport Data</h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-600"/></button>
                </div>
                
                <p className="text-sm text-slate-500 mb-3">Pilih kolom yang ingin disertakan dalam file:</p>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 border rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 mb-4">
                    <div className="flex items-center p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer border-b border-slate-200 dark:border-slate-700 mb-2" onClick={toggleAll}>
                         <div className={`w-4 h-4 border rounded mr-3 flex items-center justify-center ${selectedCols.length === columns.length ? 'bg-indigo-600 border-indigo-600' : 'border-slate-400'}`}>
                             {selectedCols.length === columns.length && <Check className="w-3 h-3 text-white"/>}
                         </div>
                         <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Pilih Semua</span>
                    </div>
                    {columns.map(col => (
                        <div key={col.key} className="flex items-center p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer" onClick={() => toggleCol(col.key)}>
                            <div className={`w-4 h-4 border rounded mr-3 flex items-center justify-center ${selectedCols.includes(col.key) ? 'bg-indigo-600 border-indigo-600' : 'border-slate-400'}`}>
                                {selectedCols.includes(col.key) && <Check className="w-3 h-3 text-white"/>}
                            </div>
                            <span className="text-sm text-slate-600 dark:text-slate-400">{col.label}</span>
                        </div>
                    ))}
                </div>

                <div className="flex gap-3">
                    <Button onClick={() => onExportPDF(selectedCols)} className="flex-1 bg-rose-600 hover:bg-rose-700" icon={FileText}>PDF</Button>
                    <Button onClick={() => onExportExcel(selectedCols)} className="flex-1 bg-emerald-600 hover:bg-emerald-700" icon={FileSpreadsheet}>Excel</Button>
                </div>
            </Card>
        </div>
    );
};

// --- CHANGE PASSWORD MODAL COMPONENT ---
const ChangePasswordModal = ({ isOpen, onClose, onSave, currentUser }) => {
    const [oldPass, setOldPass] = useState("");
    const [newPass, setNewPass] = useState("");
    const [confirmPass, setConfirmPass] = useState("");
    const [error, setError] = useState("");

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");

        if (!oldPass || !newPass || !confirmPass) {
            setError("Semua kolom harus diisi.");
            return;
        }

        if (oldPass !== currentUser.password) {
            setError("Password lama salah.");
            return;
        }

        if (newPass !== confirmPass) {
            setError("Konfirmasi password tidak cocok.");
            return;
        }

        if (newPass.length < 3) {
             setError("Password minimal 3 karakter.");
             return;
        }

        onSave(newPass);
        setOldPass("");
        setNewPass("");
        setConfirmPass("");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <Card className="max-w-sm w-full p-6 shadow-2xl border-t-4 border-t-indigo-500">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"><Key className="w-5 h-5 text-indigo-500"/> Ubah Password</h3>
                    <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-600"/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password Lama</label>
                        <Input type="password" value={oldPass} onChange={e => setOldPass(e.target.value)} placeholder="••••••" />
                    </div>
                    <div className="space-y-1.5">
                         <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password Baru</label>
                        <Input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="••••••" />
                    </div>
                    <div className="space-y-1.5">
                         <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Konfirmasi Baru</label>
                        <Input type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="••••••" />
                    </div>
                    
                    {error && <div className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-900/20 p-2 rounded border border-rose-100 dark:border-rose-800">{error}</div>}
                    
                    <div className="flex justify-end gap-2 pt-2">
                        <Button variant="ghost" onClick={onClose} type="button">Batal</Button>
                        <Button variant="primary" type="submit">Simpan Password</Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

// --- GEMINI AI ASSISTANT COMPONENT ---
const GeminiAssistant = ({ contextData, type, headers = [] }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', text: `Halo! Saya Asisten Cerdas untuk ${type}. Ada yang bisa saya bantu analisa dari data ini? ✨` }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setInput("");
        setIsLoading(true);

        try {
            let dataString = "";
            if (Array.isArray(contextData)) {
                const sample = contextData.slice(0, 100); 
                dataString = JSON.stringify(sample);
            }

            const systemPrompt = `
                Anda adalah asisten AI ahli untuk sistem manufaktur MKS.
                Saat ini user sedang melihat halaman: ${type}.
                
                Konteks Data (JSON Format - Sampel 100 baris pertama):
                ${headers.length > 0 ? `Header Kolom: ${headers.join(", ")}` : ""}
                ${dataString}

                Tugas Anda:
                1. Jawab pertanyaan user berdasarkan data di atas.
                2. Berikan jawaban yang ringkas, profesional, dan membantu.
                
                Pertanyaan User: ${userMessage}
            `;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: systemPrompt }] }]
                })
            });

            const data = await response.json();
            const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, saya tidak dapat memproses permintaan saat ini.";

            setMessages(prev => [...prev, { role: 'assistant', text: aiText }]);
        } catch (error) {
            console.error("Gemini Error:", error);
            setMessages(prev => [...prev, { role: 'assistant', text: "Maaf, terjadi kesalahan koneksi ke AI. Silakan coba lagi." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderText = (text) => {
        return text.split('\n').map((line, i) => (
            <p key={i} className={`min-h-[1em] ${line.startsWith('- ') || line.startsWith('* ') ? 'pl-4' : ''}`} dangerouslySetInnerHTML={{
                __html: line
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
                    .replace(/^- /, '• ') 
            }} />
        ));
    };

    return (
        <>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 z-[60] p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center group ${isOpen ? 'bg-rose-500 hover:bg-rose-600 rotate-90' : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-110'}`}
            >
                {isOpen ? <X className="w-6 h-6 text-white" /> : <Sparkles className="w-6 h-6 text-white animate-pulse" />}
                {!isOpen && <span className="absolute right-full mr-3 bg-slate-800 text-white text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Tanya AI ✨</span>}
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-4 md:right-6 w-[90vw] md:w-96 h-[500px] max-h-[70vh] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-[60] flex flex-col overflow-hidden animate-pop origin-bottom-right">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm"><Bot className="w-5 h-5 text-white" /></div>
                        <div><h3 className="text-white font-bold text-sm">Asisten Produksi ✨</h3><p className="text-indigo-100 text-xs">Powered by Gemini</p></div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900 custom-scrollbar">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl p-3 text-sm ai-response ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-tl-none shadow-sm'}`}>{renderText(msg.text)}</div>
                            </div>
                        ))}
                        {isLoading && <div className="flex justify-start"><div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-none p-4 shadow-sm flex gap-2 items-center"><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}} /><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}} /><div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}} /></div></div>}
                        <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={handleSend} className="p-3 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex gap-2">
                        <input className="flex-1 bg-slate-100 dark:bg-slate-700 border-0 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white" placeholder="Tanya sesuatu..." value={input} onChange={(e) => setInput(e.target.value)} />
                        <button type="submit" disabled={!input.trim() || isLoading} className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white p-2.5 rounded-xl transition-colors flex items-center justify-center"><Send className="w-4 h-4" /></button>
                    </form>
                </div>
            )}
        </>
    );
};

// --- GLOBAL CONSTANTS ---
const MANUAL_HOLIDAYS = {
  "2024-12-25": "Hari Raya Natal", "2025-01-01": "Tahun Baru 2025", "2025-01-27": "Isra Mikraj", "2025-01-29": "Imlek 2576",
  "2025-03-29": "Nyepi 1947", "2025-03-31": "Idul Fitri 1446H", "2025-04-01": "Idul Fitri 1446H", "2025-05-01": "Hari Buruh",
  "2025-05-12": "Waisak 2569", "2025-05-29": "Kenaikan Isa Al Masih", "2025-06-01": "Lahir Pancasila", "2025-06-06": "Idul Adha 1446H",
  "2025-06-27": "1 Muharram 1447H", "2025-08-17": "HUT RI ke-80", "2025-09-05": "Maulid Nabi", "2025-12-25": "Natal"
};

const PERMISSIONS = {
    SO_OUTSTANDING: 'PPIC: SO Outstanding', LOOM: 'PPIC: Jadwal Loom', SPK_LOOM: 'PPIC: SPK Loom', EXTRUDER: 'PPIC: Jadwal Extruder',
    SALES_ORDER: 'Marketing: Sales Order', CREATE_SO: 'Marketing: Buat SO', CREATE_SP: 'Marketing: Buat Surat Pesanan',
    CALC_INNER: 'Marketing: Hitung Harga Inner', CALC_KARUNG: 'Marketing: Hitung Harga Karung', CALC_KARUNG_INNER: 'Marketing: Hitung Karung+Inner',
    STOCK_MKS: 'Stock: MKS (Semua)', STOCK_RCM: 'Stock: RCM (Semua)', USER_MANAGEMENT: 'Admin: Manajemen User'
};

const DEFAULT_ADMIN = { id: 1, username: 'admin', password: '123', role: 'admin', permissions: Object.keys(PERMISSIONS), name: 'Super Admin' };

const getColorFromName = (name) => {
  if (!name) return "bg-slate-200 border-slate-300 text-slate-700";
  const n = name.toUpperCase();
  if (n.includes("HIJAU PUPUS")) return "bg-lime-300 text-lime-900 border-lime-400";
  if (n.includes("BIRU MUDA") || n.includes("LANGIT")) return "bg-sky-300 text-sky-900 border-sky-400";
  if (n.includes("PUTIH")) return "bg-slate-50 text-slate-700 border-slate-300"; 
  if (n.includes("ABU")) return "bg-slate-400 text-white border-slate-500";
  if (n.includes("BIRU")) return "bg-blue-500 text-white border-blue-600";
  if (n.includes("KUNING")) return "bg-yellow-400 text-yellow-900 border-yellow-500";
  if (n.includes("PINK") || n.includes("MERAH MUDA")) return "bg-pink-400 text-pink-900 border-pink-500";
  if (n.includes("MERAH")) return "bg-red-500 text-white border-red-600";
  if (n.includes("HIJAU")) return "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (n.includes("UNGU") || n.includes("VIOLET")) return "bg-violet-500 text-white border-violet-600";
  if (n.includes("OREN") || n.includes("ORANGE")) return "bg-orange-500 text-white border-orange-600";
  if (n.includes("HITAM")) return "bg-slate-800 text-white border-slate-700";
  if (n.includes("COKLAT")) return "bg-amber-100 text-amber-800 border-amber-300";
  return "bg-slate-200 text-slate-600 border-slate-200"; 
};

const useMobileDetect = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
};

const parseSmartCSV = (text) => {
  const rows = []; let currentRow = []; let currentVal = ''; let inQuote = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i]; const nextChar = text[i + 1];
    if (char === '"') { if (inQuote && nextChar === '"') { currentVal += '"'; i++; } else { inQuote = !inQuote; } } 
    else if (char === ',' && !inQuote) { currentRow.push(currentVal); currentVal = ''; } 
    else if ((char === '\r' || char === '\n') && !inQuote) { if (char === '\r' && nextChar === '\n') i++; currentRow.push(currentVal); rows.push(currentRow); currentRow = []; currentVal = ''; } 
    else { currentVal += char; }
  }
  if (currentRow.length > 0 || currentVal) { currentRow.push(currentVal); rows.push(currentRow); }
  return rows;
};

const parsePasteData = (text) => {
    const rows = text.trim().split(/\r\n|\n|\r/);
    return rows.map(row => row.split('\t'));
};

const STOCK_CONFIG = {
    'STOCK_RCM_BAHAN BAKU': { url: 'https://docs.google.com/spreadsheets/d/1Pli44uhgDUxJJoUyBhk0GHK8717wkmzHS5HK_IornyE/edit?usp=sharing', sheetName: 'BAHAN BAKU', query: 'SELECT A,B,C', title: 'Stock RCM - Bahan Baku' },
    'STOCK_RCM_BENANG': { url: 'https://docs.google.com/spreadsheets/d/1Pli44uhgDUxJJoUyBhk0GHK8717wkmzHS5HK_IornyE/edit?usp=sharing', sheetName: 'BENANG', query: 'SELECT A,B,C,D,E', title: 'Stock RCM - Benang' },
    'STOCK_RCM_ROLL': { url: 'https://docs.google.com/spreadsheets/d/1Pli44uhgDUxJJoUyBhk0GHK8717wkmzHS5HK_IornyE/edit?usp=sharing', sheetName: 'ROLL', query: 'SELECT A,B,C,D,E,F,G', title: 'Stock RCM - Roll' },
    'STOCK_MKS_BENANG': { url: 'https://docs.google.com/spreadsheets/d/1GbGZ4Ccz_NEmpOHXUwqLTJHBSHXW6Y5y3_Y97H1M0DA/edit?usp=sharing', sheetName: 'STOCK BENANG', query: 'SELECT A,B', title: 'Stock MKS - Benang' },
    'STOCK_MKS_KARUNG JADI': { url: 'https://docs.google.com/spreadsheets/d/1oFeEjSP42NNKecx-Su8RcmoSrm1eBHBLswOPgo9jNK8/edit?usp=sharing', sheetName: 'STOCK BALL PRESS', query: 'SELECT B,C,D,E,F,G', title: 'Stock MKS - Karung Jadi' }
};

// --- UI COMPONENTS ---
const Card = ({ children, className = "" }) => <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 hover:shadow-md transition-shadow duration-300 ${className}`}>{children}</div>;
const Button = ({ children, variant = "primary", className = "", icon: Icon, size = "md", ...props }) => {
    const base = "flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] duration-200";
    const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
    const variants = {
        primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20",
        secondary: "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 shadow-sm",
        danger: "bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20",
        success: "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20",
        ghost: "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
    };
    return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>{Icon && <Icon className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} strokeWidth={2} />}{children}</button>;
};
const Input = ({ className = "", icon: Icon, ...props }) => (<div className="relative w-full">{Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />}<input className={`w-full ${Icon ? 'pl-10' : 'px-4'} py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 dark:text-white transition-all placeholder-slate-400 ${className}`} {...props} /></div>);
const Badge = ({ children, color = "slate" }) => {
    const colors = { slate: "bg-slate-100 text-slate-600 border-slate-200", blue: "bg-blue-50 text-blue-600 border-blue-100", green: "bg-emerald-50 text-emerald-600 border-emerald-100", red: "bg-rose-50 text-rose-600 border-rose-100", purple: "bg-violet-50 text-violet-600 border-violet-100" };
    return <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${colors[color]} tracking-wide`}>{children}</span>;
};

// --- MODULES ---
const LoginModal = ({ onLogin, users }) => {
    const [user, setUser] = useState(""); const [pass, setPass] = useState(""); const [error, setError] = useState("");
    const handleSubmit = (e) => { e.preventDefault(); const foundUser = users.find(u => u.username === user && u.password === pass); if (foundUser) onLogin(foundUser); else setError("Username atau Password salah!"); };
    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 p-4">
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl shadow-indigo-500/10 w-full max-w-sm border border-white/50 dark:border-slate-700">
                <div className="flex flex-col items-center mb-8"><div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30 mb-4 transform -rotate-6"><Activity className="w-8 h-8 text-white" strokeWidth={2.5} /></div><h2 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">MKS System</h2><p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Silakan masuk untuk melanjutkan</p></div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Username</label><Input placeholder="Masukkan username" value={user} onChange={e => setUser(e.target.value)} icon={User} /></div>
                    <div className="space-y-1.5"><label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Password</label><Input type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} icon={Lock} /></div>
                    {error && <div className="flex items-center gap-2 text-rose-600 text-xs font-medium bg-rose-50 dark:bg-rose-900/20 p-3 rounded-xl border border-rose-100 dark:border-rose-800"><AlertTriangle className="w-4 h-4"/> {error}</div>}
                    <Button type="submit" className="w-full py-3 text-base font-bold" variant="primary">Masuk Dashboard</Button>
                </form>
            </div>
        </div>
    );
};

const UserManagement = ({ isDarkMode, users, onUpdateUsers }) => {
    const [isEditing, setIsEditing] = useState(false); const [editUser, setEditUser] = useState(null);
    const handleSave = (e) => { e.preventDefault(); let updatedUsers = editUser.id ? users.map(u => u.id === editUser.id ? editUser : u) : [...users, { ...editUser, id: Date.now(), role: 'user' }]; onUpdateUsers(updatedUsers); setIsEditing(false); setEditUser(null); };
    
    const handleDelete = (id) => {
        if (window.confirm("Apakah Anda yakin ingin menghapus user ini?")) {
            onUpdateUsers(users.filter(u => u.id !== id));
        }
    };

    const togglePermission = (key) => { const currentPerms = editUser.permissions || []; setEditUser({ ...editUser, permissions: currentPerms.includes(key) ? currentPerms.filter(p => p !== key) : [...currentPerms, key] }); };
    if (isEditing) {
        return (
            <div className="h-full p-6 overflow-y-auto animate-fade-in">
                <div className="max-w-3xl mx-auto"><div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-slate-800 dark:text-white">{editUser.id ? 'Edit User' : 'Tambah User'}</h2><Button variant="ghost" onClick={() => setIsEditing(false)} icon={X} className="hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full p-2" size="sm" /></div>
                    <Card className="p-8 space-y-8"><div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="space-y-2"><label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Username</label><Input value={editUser.username} onChange={e => setEditUser({...editUser, username: e.target.value})} /></div><div className="space-y-2"><label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label><Input value={editUser.password} onChange={e => setEditUser({...editUser, password: e.target.value})} /></div><div className="col-span-full space-y-2"><label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nama Lengkap</label><Input value={editUser.name} onChange={e => setEditUser({...editUser, name: e.target.value})} /></div></div><div><h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-4 border-b pb-2 dark:border-slate-700 flex items-center gap-2"><Shield className="w-4 h-4"/> Hak Akses</h3><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{Object.entries(PERMISSIONS).map(([key, label]) => (<div key={key} onClick={() => togglePermission(key)} className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all duration-200 ${editUser.permissions?.includes(key) ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-500/50 shadow-sm' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}><div className={`w-5 h-5 rounded-md flex items-center justify-center mr-3 transition-colors ${editUser.permissions?.includes(key) ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-600 text-transparent'}`}><Check className="w-3.5 h-3.5" strokeWidth={3} /></div><span className={`text-xs font-semibold ${editUser.permissions?.includes(key) ? 'text-indigo-900 dark:text-indigo-200' : 'text-slate-600 dark:text-slate-400'}`}>{label}</span></div>))}</div></div><div className="flex justify-end gap-3 pt-6 border-t dark:border-slate-700"><Button variant="secondary" onClick={() => setIsEditing(false)}>Batal</Button><Button onClick={handleSave} icon={Save}>Simpan Data</Button></div></Card>
                </div>
            </div>
        );
    }
    return (
        <div className="h-full p-6 overflow-y-auto space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"><div><h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3"><Users className="text-indigo-600 w-7 h-7" /> Manajemen User</h2><p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Kelola akun dan izin akses aplikasi.</p></div><Button onClick={() => { setEditUser({ username: '', password: '', name: '', permissions: [] }); setIsEditing(true); }} icon={UserPlus}>Tambah User</Button></div>
            <Card className="overflow-hidden border-0 shadow-md"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur border-b border-slate-200 dark:border-slate-700"><tr><th className="p-5 font-semibold text-slate-600 dark:text-slate-300 uppercase text-xs tracking-wider">User</th><th className="p-5 font-semibold text-slate-600 dark:text-slate-300 uppercase text-xs tracking-wider">Kredensial</th><th className="p-5 font-semibold text-slate-600 dark:text-slate-300 uppercase text-xs tracking-wider">Role & Akses</th><th className="p-5 text-right font-semibold text-slate-600 dark:text-slate-300 uppercase text-xs tracking-wider">Aksi</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">{users.map(user => (<tr key={user.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors group"><td className="p-5"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-indigo-500/20">{user.username.slice(0,2).toUpperCase()}</div><div><p className="font-semibold text-slate-900 dark:text-white">{user.name}</p><p className="text-xs text-slate-400 font-mono mt-0.5">ID: {user.id}</p></div></div></td><td className="p-5"><div className="flex flex-col gap-1"><div className="flex items-center gap-2"><User className="w-3 h-3 text-slate-400"/><span className="text-slate-700 dark:text-slate-300 font-medium text-xs">{user.username}</span></div><div className="flex items-center gap-2"><Lock className="w-3 h-3 text-slate-400"/><span className="text-slate-500 text-xs font-mono">••••••</span></div></div></td><td className="p-5">{user.role === 'admin' ? <Badge color="purple">SUPER ADMIN</Badge> : (<div className="flex flex-wrap gap-1.5 max-w-xs">{user.permissions?.slice(0, 3).map(p => <Badge key={p} color="slate">{p.split(':')[0]}</Badge>)}{user.permissions?.length > 3 && <Badge color="slate">+{user.permissions.length - 3}</Badge>}</div>)}</td>
                <td className="p-5 text-right">
                    {user.role !== 'admin' && (
                        <div className="flex justify-end gap-2">
                            <Button 
                                variant="secondary" 
                                size="sm"
                                icon={Edit} 
                                className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:border-indigo-900 dark:hover:bg-indigo-900/50" 
                                onClick={() => { setEditUser(user); setIsEditing(true); }}
                            >
                                Edit
                            </Button>
                            <Button 
                                variant="secondary" 
                                size="sm"
                                icon={Trash2} 
                                className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-900/50" 
                                onClick={() => handleDelete(user.id)}
                            >
                                Hapus
                            </Button>
                        </div>
                    )}
                </td>
            </tr>))}</tbody></table></div></Card>
        </div>
    );
};

const ConfirmationModal = ({ isOpen, title, message, onConfirm, onCancel, isAlertOnly }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"><Card className="max-w-md w-full p-6 border-t-4 border-t-indigo-500 shadow-2xl transform scale-100 transition-transform"><h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">{isAlertOnly ? <Info className="text-indigo-500 w-6 h-6"/> : <AlertTriangle className="text-orange-500 w-6 h-6"/>}{title}</h3><p className="text-slate-600 dark:text-slate-300 mb-8 text-sm leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">{message}</p><div className="flex justify-end gap-3">{!isAlertOnly && <Button variant="secondary" onClick={onCancel}>Batal</Button>}<Button variant={isAlertOnly ? "primary" : "danger"} onClick={onConfirm}>{isAlertOnly ? 'Mengerti' : 'Ya, Lanjutkan'}</Button></div></Card></div>
    );
};

const PasteModal = ({ isOpen, onClose, onProcess }) => {
    const [text, setText] = useState("");
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"><Card className="max-w-3xl w-full p-6 flex flex-col h-[80vh] shadow-2xl"><div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100 dark:border-slate-700"><h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"><ClipboardList className="w-5 h-5 text-indigo-500"/> Tempel Data Excel</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button></div><div className="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 p-4 overflow-hidden"><textarea className="w-full h-full bg-transparent border-none outline-none resize-none text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed" placeholder="Paste data (Ctrl+V) di sini..." value={text} onChange={(e) => setText(e.target.value)}/></div><div className="mt-6 flex justify-end gap-3"><Button variant="ghost" onClick={onClose}>Batal</Button><Button variant="success" onClick={() => { onProcess(text); setText(""); }} disabled={!text.trim()}>Proses Data</Button></div></Card></div>
    );
}

const Popup = ({title, onClose, pos, children}) => (
    <div className="fixed z-[100] bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-xl border border-slate-200/60 dark:border-slate-600 p-4 w-72 animate-in fade-in zoom-in-95 ring-1 ring-black/5" style={{top: pos.y+15, left: Math.min(pos.x, window.innerWidth-290)}}><div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100 dark:border-slate-700"><h3 className="font-bold text-sm text-slate-800 dark:text-white">{title}</h3><button onClick={onClose} className="hover:bg-slate-100 rounded-full p-1 transition-colors"><X className="w-3.5 h-3.5 text-slate-400"/></button></div><div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-snug">{children}</div></div>
);

const SettingsModal = ({onClose, config, setConfig, isDark}) => (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in"><Card className="w-full max-w-md shadow-2xl"><div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center"><h3 className="font-bold text-lg text-slate-800 dark:text-white">Pengaturan Data</h3><button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button></div><div className="p-6 space-y-5"><div className="space-y-1.5"><label className="text-xs font-bold uppercase text-slate-500 tracking-wider">URL Google Sheet</label><Input value={config.url} onChange={e=>setConfig({...config, url:e.target.value})}/></div><div className="grid grid-cols-2 gap-4"><div className="space-y-1.5"><label className="text-xs font-bold uppercase text-slate-500 tracking-wider">Nama Sheet</label><Input value={config.sheetName} onChange={e=>setConfig({...config, sheetName:e.target.value})}/></div><div className="space-y-1.5"><label className="text-xs font-bold uppercase text-slate-500 tracking-wider">Query (Gviz)</label><Input value={config.query || ''} placeholder="SELECT A,B..." onChange={e=>setConfig({...config, query:e.target.value})}/></div></div><Button onClick={onClose} className="w-full mt-4" variant="primary">Simpan & Tutup</Button></div></Card></div>
);

const usePDFExport = (chartRef, viewStartDate, setViewStartDate, daysToRender, setDaysToRender, isDarkMode, title, dimensions, pdfOrientation = 'l') => {
    const [isExporting, setIsExporting] = useState(false);
    useEffect(() => {
        if (!window.html2canvas) { const s1 = document.createElement("script"); s1.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"; document.head.appendChild(s1); }
        if (!window.jspdf) { const s2 = document.createElement("script"); s2.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; document.head.appendChild(s2); }
    }, []);
    const handleExport = useCallback(async (tasksData = []) => {
        if (!chartRef.current || !window.html2canvas || !window.jspdf) return;
        setIsExporting(true);
        const originalStyles = { overflow: chartRef.current.style.overflow, width: chartRef.current.style.width };
        chartRef.current.style.overflow = 'visible'; chartRef.current.style.width = 'fit-content';
        setTimeout(async () => {
            try {
                const canvas = await window.html2canvas(chartRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF(pdfOrientation, 'mm', 'a4');
                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                const pdfW = pdf.internal.pageSize.getWidth();
                const pdfH = (canvas.height * (pdfW - 20)) / canvas.width;
                pdf.setFontSize(12); pdf.text(title, 10, 10);
                pdf.addImage(imgData, 'JPEG', 10, 15, pdfW - 20, pdfH);
                pdf.save(`${title.replace(/\s/g, '_')}.pdf`);
            } catch (err) { console.error(err); }
            finally { chartRef.current.style.overflow = originalStyles.overflow; chartRef.current.style.width = originalStyles.width; setIsExporting(false); }
        }, 500);
    }, [chartRef, title, pdfOrientation]);
    return { isExporting, handleExport };
};

// --- EXPORT HOOKS ---
const useExcelExport = () => {
    useEffect(() => {
        if (!window.XLSX) {
            const script = document.createElement('script');
            script.src = "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
            document.head.appendChild(script);
        }
    }, []);

    const exportToExcel = (data, columns, filename) => {
        if (!window.XLSX) { alert("Library Excel sedang dimuat..."); return; }
        const wsData = data.map(row => {
            const newRow = {};
            columns.forEach(col => newRow[col.label] = row[col.key]);
            return newRow;
        });
        const ws = window.XLSX.utils.json_to_sheet(wsData);
        const wb = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(wb, ws, "Data");
        window.XLSX.writeFile(wb, `${filename}.xlsx`);
    };
    return { exportToExcel };
};

const useTablePDFExport = () => {
    useEffect(() => {
         if (!window.jspdf) { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; document.head.appendChild(s); }
         if (!window.jspdfAutoTable) { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.29/jspdf.plugin.autotable.min.js"; document.head.appendChild(s); }
    }, []);

    const exportToPDF = (data, columns, filename) => {
        if (!window.jspdf || !window.jspdf.jsPDF) { alert("Library PDF sedang dimuat..."); return; }
        const doc = new window.jspdf.jsPDF('l', 'mm', 'a4'); // Landscape
        const tableCols = columns.map(c => ({ header: c.label, dataKey: c.key }));
        const tableRows = data.map(row => {
             const r = {};
             columns.forEach(c => r[c.key] = row[c.key]);
             return r;
        });

        doc.setFontSize(14);
        doc.text(filename, 14, 15);
        doc.autoTable({
            columns: tableCols,
            body: tableRows,
            startY: 20,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
        });
        doc.save(`${filename}.pdf`);
    };
    return { exportToPDF };
};

// --- STOCK VIEW COMPONENT ---
const StockView = ({ activeMenu, isDarkMode }) => {
    const [data, setData] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [hideZero, setHideZero] = useState(true); 
    const chartRef = useRef(null);
    const initialConfig = STOCK_CONFIG[activeMenu] || { url: '', sheetName: '', query: '', title: 'Stock Data' };
    const [config, setConfig] = useState(initialConfig);
    const { isExporting, handleExport } = usePDFExport(chartRef, null, ()=>{}, 0, ()=>{}, isDarkMode, config.title, null, 'p');
    
    useEffect(() => { if (STOCK_CONFIG[activeMenu]) { setConfig(STOCK_CONFIG[activeMenu]); setHideZero(true); } }, [activeMenu]);
    
    const fetchData = useCallback(async () => {
        if(!config.url) return;
        setLoading(true);
        try {
            const idMatch = config.url.match(/\/d\/([a-zA-Z0-9-_]+)/);
            if (!idMatch) throw new Error("URL Invalid");
            const tq = config.query ? `&tq=${encodeURIComponent(config.query)}` : '';
            const res = await fetch(`https://docs.google.com/spreadsheets/d/${idMatch[1]}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(config.sheetName)}${tq}`);
            const rows = parseSmartCSV(await res.text());
            if (rows.length > 0) { setHeaders(rows[0].map(h => h.replace(/"/g, ''))); setData(rows.slice(1)); } else { setHeaders([]); setData([]); }
        } catch(e) { console.error(e); } setLoading(false);
    }, [config]);
    useEffect(() => { fetchData(); }, [fetchData]);

    const filteredData = data.filter(row => {
        const matchesSearch = row.some(cell => (cell || "").toString().toLowerCase().includes(searchTerm.toLowerCase()));
        let matchesZero = true;
        if (hideZero && row.length > 0) {
            const targetIndex = row.length - 1;
            const rawVal = (row[targetIndex] || "0").replace(/[",]/g, '').trim();
            if (rawVal === "0" || rawVal === "-" || parseFloat(rawVal) === 0) matchesZero = false;
        }
        return matchesSearch && matchesZero;
    });

    const summaryData = useMemo(() => {
        if (activeMenu !== 'STOCK_MKS_KARUNG JADI') return null;
        let totalBall = 0;
        let totalPcs = 0;
        const parseNum = (val) => { if (!val) return 0; let str = val.toString().replace(/[^\d.,-]/g, ''); if (!str) return 0; return parseFloat(str.replace(/,/g, '')) || 0; };
        let idxBall = headers.findIndex(h => h.toUpperCase().includes('BALL'));
        let idxPcs = 5; 
        filteredData.forEach(row => {
            if (idxBall !== -1 && row[idxBall]) totalBall += parseNum(row[idxBall]);
            if (row.length > idxPcs && row[idxPcs]) totalPcs += parseNum(row[idxPcs]);
        });
        return { totalBall, totalPcs };
    }, [activeMenu, filteredData, headers]);

    if (!config.url) return <div className="p-10 text-center text-slate-400 animate-fade-in">Pilih menu stock yang valid dari sidebar.</div>;

    return (
        <div className="flex-1 flex flex-col overflow-hidden h-full bg-slate-50 dark:bg-slate-900 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm z-10">
                 <div className="relative w-full md:w-72"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><Input placeholder="Cari data stock..." className="pl-10 py-2" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                 <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setHideZero(!hideZero)} icon={hideZero ? EyeOff : Loader2}>{hideZero ? "Hide 0" : "Show All"}</Button>
                    <Button variant="secondary" size="sm" onClick={() => setIsSettingsOpen(true)} icon={Settings}>Config</Button>
                    <Button variant="secondary" size="sm" onClick={()=>handleExport(filteredData)} disabled={isExporting} icon={FileDown}>PDF</Button>
                    <Button onClick={fetchData} size="sm" icon={loading ? Loader2 : RefreshCw} className={loading ? "animate-spin" : ""}>Sync</Button>
                 </div>
            </div>
            <div className="flex-1 overflow-auto p-6" ref={chartRef}>
                {summaryData && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20 flex items-center gap-4 transform transition hover:scale-[1.01]">
                            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl"><Calculator className="w-7 h-7 text-white"/></div>
                            <div><p className="text-indigo-100 text-xs font-bold uppercase tracking-wider mb-1">Total Ball</p><p className="text-3xl font-bold tracking-tight">{summaryData.totalBall.toLocaleString('id-ID')}</p></div>
                        </div>
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/20 flex items-center gap-4 transform transition hover:scale-[1.01]">
                            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl"><Package className="w-7 h-7 text-white"/></div>
                            <div><p className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">Total Pcs</p><p className="text-3xl font-bold tracking-tight">{summaryData.totalPcs.toLocaleString('id-ID')}</p></div>
                        </div>
                    </div>
                )}
                <Card className="overflow-hidden border-0 shadow-md"><div className="overflow-x-auto"><table className="w-full text-left border-collapse text-sm"><thead className="bg-slate-50/80 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 backdrop-blur"><tr>{headers.map((h, i) => <th key={i} className="p-4 font-bold text-slate-600 dark:text-slate-300 uppercase text-[11px] tracking-wider whitespace-nowrap">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">{filteredData.map((row, rIdx) => (<tr key={rIdx} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors">{row.map((cell, cIdx) => <td key={cIdx} className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300 text-xs">{cell ? cell.replace(/"/g, '') : ''}</td>)}</tr>))}{filteredData.length === 0 && <tr><td colSpan={headers.length} className="p-12 text-center text-slate-400 italic">Data tidak ditemukan</td></tr>}</tbody></table></div></Card>
            </div>
            {isSettingsOpen && <SettingsModal onClose={()=>setIsSettingsOpen(false)} config={config} setConfig={setConfig} isDark={isDarkMode} />}
        </div>
    );
};

// === GANTT LOOM ===
const LoomGantt = ({ isDarkMode, isMobile }) => {
    const [tasks, setTasks] = useState([]);
    const [viewStartDate, setViewStartDate] = useState(new Date());
    const [daysToRender, setDaysToRender] = useState(45);
    const [loading, setLoading] = useState(false);
    const [sheetConfig, setSheetConfig] = useState({ url: 'https://docs.google.com/spreadsheets/d/1fMkD2pPUV1rU_AXFOctdkY6ejEMMyK0VQgP_NPw1fVI/edit?usp=sharing', sheetName: 'Data_Loom' });
    const [selectedTask, setSelectedTask] = useState(null);
    const [popupPos, setPopupPos] = useState({x:0, y:0});
    const [filterRoll, setFilterRoll] = useState("");
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const chartRef = useRef(null);
    const { isExporting, handleExport } = usePDFExport(chartRef, viewStartDate, setViewStartDate, daysToRender, setDaysToRender, isDarkMode, "Jadwal Produksi LOOM");
    const CELL_WIDTH = isMobile ? 40 : 48; const SIDEBAR_WIDTH = isMobile ? 140 : 220;

    const fetchData = useCallback(async () => {
        if(!sheetConfig.url) return; setLoading(true);
        try {
            const idMatch = sheetConfig.url.match(/\/d\/([a-zA-Z0-9-_]+)/);
            const res = await fetch(`https://docs.google.com/spreadsheets/d/${idMatch[1]}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetConfig.sheetName)}`);
            const lines = parseSmartCSV(await res.text()).slice(1);
            const parsed = lines.map((cols, i) => {
                let dateStr = (cols[3] || '').replace(/"/g, '');
                if(dateStr.includes('/')) { const p = dateStr.split('/'); if(p.length===3) dateStr = `${p[2]}-${p[1]}-${p[0]}`; }
                return { id: i, machineNo: cols[0], machineName: cols[1], name: cols[2]||'', start: dateStr, duration: parseInt(cols[4]||1), color: getColorFromName(cols[2]) };
            }).filter(t => !isNaN(new Date(t.start).getTime()));
            setTasks(parsed);
            if(parsed.length) { const min = parsed.reduce((m,p) => p.start < m ? p.start : m, parsed[0].start); setViewStartDate(new Date(min)); }
        } catch(e) { console.error(e); } setLoading(false);
    }, [sheetConfig]);
    useEffect(() => { fetchData(); }, [fetchData]);

    const groups = useMemo(() => { 
        const g = {}; tasks.forEach(t => { if(!g[t.machineNo]) g[t.machineNo] = { ...t, items: [] }; g[t.machineNo].items.push(t); });
        let arr = Object.values(g).map(gr => { gr.items.sort((a,b) => new Date(a.start) - new Date(b.start)); return gr; });
        return filterRoll ? arr.filter(gr => gr.items.some(i => i.name === filterRoll)) : arr;
    }, [tasks, filterRoll]);

    const timeline = Array.from({length: daysToRender}, (_, i) => { const d = new Date(viewStartDate); d.setDate(d.getDate() + i); return d; });
    const getOffsetX = (dStr) => Math.ceil((new Date(dStr) - viewStartDate) / (86400000)) * CELL_WIDTH;

    const todaySummary = useMemo(() => {
        const summaryDate = new Date(viewStartDate); summaryDate.setHours(0,0,0,0);
        const summary = {}; const activeMachineTypes = new Set(); const totalPerType = {}; let totalActiveMachines = 0; 
        tasks.forEach(t => {
            const start = new Date(t.start); const end = new Date(start); end.setDate(end.getDate() + t.duration);
            const sTime = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
            const eTime = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
            const vTime = new Date(summaryDate.getFullYear(), summaryDate.getMonth(), summaryDate.getDate()).getTime();
            if (vTime >= sTime && vTime < eTime) {
                if (!summary[t.name]) summary[t.name] = { total: 0, machines: {} };
                const mType = (t.machineName || "LAINNYA").trim().toUpperCase(); activeMachineTypes.add(mType);
                summary[t.name].total++; if (!summary[t.name].machines[mType]) summary[t.name].machines[mType] = 0; summary[t.name].machines[mType]++; 
                totalActiveMachines++; if (!totalPerType[mType]) totalPerType[mType] = 0; totalPerType[mType]++;
            }
        });
        const machineColumns = Array.from(activeMachineTypes).sort();
        const data = Object.entries(summary).map(([name, stats]) => ({ name, total: stats.total, machines: stats.machines })).sort((a,b) => b.total - a.total);
        return { data, machineColumns, totalActiveMachines, totalPerType };
    }, [tasks, viewStartDate]);

    return (
        <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden animate-fade-in">
            <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm z-20">
                <div className="flex gap-2 items-center">
                    <div className="relative">
                        <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"/>
                        <select className="pl-8 pr-8 py-1.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-medium outline-none cursor-pointer text-slate-700 dark:text-slate-200" onChange={e=>setFilterRoll(e.target.value)} value={filterRoll}>
                            <option value="">Semua Roll</option>{[...new Set(tasks.map(t=>t.name))].sort().map(n=><option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                    <Button variant={isSummaryOpen ? "primary" : "secondary"} size="sm" onClick={() => setIsSummaryOpen(!isSummaryOpen)} icon={LayoutList}>Summary</Button>
                </div>
                <div className="flex gap-2"><Button variant="secondary" size="sm" onClick={()=>handleExport(tasks)} disabled={isExporting} icon={isExporting ? Loader2 : FileDown}>PDF</Button><Button variant="secondary" size="sm" onClick={()=>setIsSettingsOpen(true)} icon={Settings}></Button><Button size="sm" onClick={fetchData} icon={loading ? Loader2 : RefreshCw}>Sync</Button></div>
            </div>
            {isSummaryOpen && (
                <div className="p-5 bg-indigo-50/50 dark:bg-slate-800 border-b border-indigo-100 dark:border-slate-700 overflow-x-auto animate-slide-in">
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-bold text-sm uppercase text-indigo-900 dark:text-indigo-300 flex items-center gap-2"><BarChart3 className="w-4 h-4"/> Ringkasan Produksi Harian</h4>
                            <Badge color="green">Total Mesin: {todaySummary.totalActiveMachines}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">{todaySummary.machineColumns.map(mType => <span key={mType} className="px-2.5 py-1.5 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 shadow-sm text-slate-600 dark:text-slate-300"><strong>{mType}:</strong> {todaySummary.totalPerType[mType]}</span>)}</div>
                        {todaySummary.data.length > 0 ? (
                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-slate-100 dark:bg-slate-800 font-bold">
                                        <tr>
                                            <th className="p-2 border-r border-slate-200 dark:border-slate-700">Speck Roll</th>
                                            <th className="p-2 w-16 text-center border-r border-slate-200 dark:border-slate-700">Total</th>
                                            {todaySummary.machineColumns.map(col => <th key={col} className="p-2 text-center border-r border-slate-200 dark:border-slate-700">{col}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {todaySummary.data.map((row, i) => (
                                            <tr key={i} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                                <td className="p-2 font-medium border-r border-slate-100 dark:border-slate-800">{row.name}</td>
                                                <td className="p-2 text-center font-bold bg-slate-50 dark:bg-slate-800/30 border-r border-slate-100 dark:border-slate-800">{row.total}</td>
                                                {todaySummary.machineColumns.map(col => (
                                                    <td key={col} className={`p-2 text-center border-r border-slate-100 dark:border-slate-800 ${row.machines[col] ? 'bg-indigo-50/50 dark:bg-indigo-900/20 font-bold text-indigo-700 dark:text-indigo-300' : 'text-slate-300'}`}>
                                                        {row.machines[col] || '-'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : <p className="text-xs italic opacity-60">Tidak ada produksi aktif pada tanggal view saat ini.</p>}
                    </div>
                </div>
            )}
            <div className="flex-1 overflow-auto relative custom-scrollbar bg-white dark:bg-slate-900" ref={chartRef}>
                <div style={{ width: SIDEBAR_WIDTH + (timeline.length * CELL_WIDTH), minWidth: '100%' }}>
                    <div className="sticky top-0 z-30 flex bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 h-[52px] shadow-sm">
                        <div className="sticky left-0 z-40 flex w-[var(--w)] border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.05)]" style={{'--w': `${SIDEBAR_WIDTH}px`}}><div className="w-[50px] flex items-center justify-center text-xs font-bold text-slate-500 border-r border-slate-200 dark:border-slate-700">No</div><div className="flex-1 flex items-center px-4 text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Mesin</div></div>
                        {timeline.map((d,i) => { const isHol = MANUAL_HOLIDAYS[d.toISOString().split('T')[0]] || d.getDay()===0; return (<div key={i} className={`flex-shrink-0 border-r border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center ${isHol ? 'bg-rose-50/50 dark:bg-rose-900/10' : ''}`} style={{width: CELL_WIDTH}}><span className={`text-[11px] font-bold ${isHol ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>{d.getDate()}</span><span className="text-[9px] text-slate-400 uppercase">{d.toLocaleDateString('id',{month:'short'})}</span></div>) })}
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 flex pointer-events-none ml-[var(--ml)]" style={{'--ml': `${SIDEBAR_WIDTH}px`}}>{timeline.map((_,i) => <div key={i} className="flex-shrink-0 border-r border-slate-100 dark:border-slate-800 h-full" style={{width: CELL_WIDTH}}/>)}</div>
                        <div className="absolute top-0 bottom-0 border-l-2 border-rose-500 z-10 dashed opacity-50" style={{left: SIDEBAR_WIDTH + getOffsetX(new Date().toISOString().split('T')[0])}} />
                        {groups.map((g, idx) => (
                            <div key={g.machineNo} className={`flex border-b border-slate-100 dark:border-slate-800 h-[48px] hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${idx%2===0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/40 dark:bg-slate-900'}`}>
                                <div className="sticky left-0 z-20 flex w-[var(--w)] border-r border-slate-200 dark:border-slate-700 bg-inherit shadow-[4px_0_10px_-2px_rgba(0,0,0,0.05)]" style={{'--w': `${SIDEBAR_WIDTH}px`}}><div className="w-[50px] flex items-center justify-center text-xs font-bold text-indigo-600 border-r border-slate-100 dark:border-slate-700">{g.machineNo}</div><div className="flex-1 flex items-center px-4 text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{g.machineName}</div></div>
                                <div className="flex-1 relative">{g.items.map(t => { const left = getOffsetX(t.start); return (<div key={t.id} className="absolute top-2.5 h-7 cursor-pointer group" style={{left, width: t.duration * CELL_WIDTH}} onClick={(e)=>{e.stopPropagation(); setPopupPos({x:e.clientX, y:e.clientY}); setSelectedTask(t);}}><div className={`absolute inset-0 rounded-lg border ${t.color} shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 flex items-center px-2.5 overflow-hidden`}><span className="text-[10px] font-bold truncate leading-none">{t.name}</span></div></div>) })}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <GeminiAssistant contextData={tasks} type="Jadwal Loom" />
            {selectedTask && <Popup title="Detail Order" onClose={()=>setSelectedTask(null)} pos={popupPos}><div className="space-y-1"><p className="font-medium text-indigo-700 dark:text-indigo-300">{selectedTask.name}</p><div className="grid grid-cols-2 gap-2 text-xs text-slate-500"><p>Mesin: <span className="text-slate-700 dark:text-slate-300">{selectedTask.machineNo}</span></p><p>Tgl: <span className="text-slate-700 dark:text-slate-300">{new Date(selectedTask.start).toLocaleDateString()}</span></p></div></div></Popup>}
            {isSettingsOpen && <SettingsModal onClose={()=>setIsSettingsOpen(false)} config={sheetConfig} setConfig={setSheetConfig} isDark={isDarkMode} />}
        </div>
    );
};

// === GANTT EXTRUDER ===
const ExtruderGantt = ({ isDarkMode, isMobile }) => {
    const [tasks, setTasks] = useState([]);
    const [viewStartDate, setViewStartDate] = useState(new Date());
    const [hoursToRender, setHoursToRender] = useState(48);
    const [loading, setLoading] = useState(false);
    const [sheetConfig, setSheetConfig] = useState({ url: 'https://docs.google.com/spreadsheets/d/1fMkD2pPUV1rU_AXFOctdkY6ejEMMyK0VQgP_NPw1fVI/edit?usp=sharing', sheetName: 'Data_Extruder' });
    const [selectedTask, setSelectedTask] = useState(null);
    const [popupPos, setPopupPos] = useState({x:0, y:0});
    const [filterBenang, setFilterBenang] = useState("");
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const chartRef = useRef(null);
    const { isExporting, handleExport } = usePDFExport(chartRef, viewStartDate, setViewStartDate, hoursToRender, setHoursToRender, isDarkMode, "Jadwal Produksi EXTRUDER");
    const CELL_WIDTH = isMobile ? 30 : 40; const SIDEBAR_WIDTH = isMobile ? 140 : 220;

    const fetchData = useCallback(async () => {
        if(!sheetConfig.url) return; setLoading(true);
        try {
            const idMatch = sheetConfig.url.match(/\/d\/([a-zA-Z0-9-_]+)/);
            const res = await fetch(`https://docs.google.com/spreadsheets/d/${idMatch[1]}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetConfig.sheetName)}`);
            const lines = parseSmartCSV(await res.text()).slice(1);
            const parsed = lines.map((cols, i) => {
                let dateStr = (cols[3] || '').replace(/"/g, '');
                 if(dateStr.includes('/')) { const [dPart, tPart] = dateStr.split(' '); const dParts = dPart.split('/'); if(dParts.length === 3) { dateStr = `${dParts[2]}-${dParts[1]}-${dParts[0]}T${tPart || '00:00:00'}`; } } else if (!dateStr.includes('T') && dateStr.includes(' ')) { dateStr = dateStr.replace(' ', 'T'); }
                const itemName = (cols[2] || '').replace(/"/g, '');
                const mixer = (cols[7] || '').replace(/"/g, '');
                const prod = (cols[6] || '').replace(/"/g, '');
                let display = itemName; if(mixer) display += ` (${mixer} MIX)`; if(prod) display += ` ${prod}KG`;
                return { id: i, machineNo: cols[0], machineName: cols[1], name: display, originalName: itemName, start: new Date(dateStr), duration: parseFloat(cols[4]||1), color: getColorFromName(itemName) };
            }).filter(t => !isNaN(t.start.getTime()));
            setTasks(parsed);
            if(parsed.length) { parsed.sort((a,b)=>a.start-b.start); setViewStartDate(parsed[0].start); }
        } catch(e) { console.error(e); } setLoading(false);
    }, [sheetConfig]);
    useEffect(() => { fetchData(); }, [fetchData]);

    const groups = useMemo(() => { 
        const g = {}; tasks.forEach(t => { if(!g[t.machineNo]) g[t.machineNo] = { ...t, items: [] }; g[t.machineNo].items.push(t); });
        let arr = Object.values(g).map(gr => { gr.items.sort((a,b) => new Date(a.start) - new Date(b.start)); return gr; });
        return filterBenang ? arr.filter(gr => gr.items.some(i => i.originalName === filterBenang)) : arr;
    }, [tasks, filterBenang]);

    const timeline = Array.from({length: hoursToRender}, (_, i) => { const d = new Date(viewStartDate); d.setHours(d.getHours() + i); return d; });
    const getOffsetX = (d) => ((d - viewStartDate) / 3600000) * CELL_WIDTH;

    return (
        <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden animate-fade-in">
             <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm z-20">
                <div className="flex gap-2 items-center">
                    <select className="pl-3 pr-8 py-1.5 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-medium" onChange={e=>setFilterBenang(e.target.value)} value={filterBenang}>
                        <option value="">Semua Benang</option>{[...new Set(tasks.map(t=>t.originalName))].sort().map(n=><option key={n} value={n}>{n}</option>)}
                    </select>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
                        <Button variant="ghost" size="sm" className="h-6 w-8 p-0" onClick={() => setHoursToRender(prev => Math.max(12, prev - 12))}>-12</Button>
                        <span className="text-xs font-bold w-8 text-center">{hoursToRender}h</span>
                        <Button variant="ghost" size="sm" className="h-6 w-8 p-0" onClick={() => setHoursToRender(prev => prev + 12)}>+12</Button>
                    </div>
                </div>
                <div className="flex gap-2"><Button variant="secondary" size="sm" onClick={()=>handleExport(tasks)} disabled={isExporting} icon={isExporting ? Loader2 : FileDown}>PDF</Button><Button variant="secondary" className="px-2 py-1.5 text-xs" onClick={()=>setIsSettingsOpen(true)} icon={Settings}></Button><Button className="px-3 py-1.5 text-xs" onClick={fetchData} icon={loading ? Loader2 : RefreshCw}>Sync</Button></div>
            </div>
            <div className="flex-1 overflow-auto relative custom-scrollbar bg-white dark:bg-slate-900" ref={chartRef}>
                <div style={{ width: SIDEBAR_WIDTH + (timeline.length * CELL_WIDTH), minWidth: '100%' }}>
                    <div className="sticky top-0 z-30 flex bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 h-[52px] shadow-sm">
                        <div className="sticky left-0 z-40 flex w-[var(--w)] border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" style={{'--w': `${SIDEBAR_WIDTH}px`}}><div className="w-[50px] flex items-center justify-center text-xs font-bold text-slate-500 border-r">No</div><div className="flex-1 flex items-center px-4 text-xs font-bold text-slate-600 dark:text-slate-300">Mesin Extruder</div></div>
                        {timeline.map((d,i) => (<div key={i} className="flex-shrink-0 border-r border-slate-100 dark:border-slate-700/50 flex flex-col items-center justify-center" style={{width: CELL_WIDTH}}><span className="text-[9px] font-bold">{d.getHours()}:00</span></div>))}
                    </div>
                    <div className="relative">
                         <div className="absolute inset-0 flex pointer-events-none ml-[var(--ml)]" style={{'--ml': `${SIDEBAR_WIDTH}px`}}>{timeline.map((_,i) => <div key={i} className="flex-shrink-0 border-r border-slate-100 dark:border-slate-800 h-full" style={{width: CELL_WIDTH}}/>)}</div>
                         <div className="absolute top-0 bottom-0 border-l-2 border-red-500 z-10 dashed opacity-50" style={{left: SIDEBAR_WIDTH + getOffsetX(new Date())}} />
                         {groups.map((g, idx) => (
                            <div key={g.machineNo} className={`flex border-b border-slate-100 dark:border-slate-800 h-[45px] ${idx%2===0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/30 dark:bg-slate-900'}`}>
                                <div className="sticky left-0 z-20 flex w-[var(--w)] border-r border-slate-200 dark:border-slate-700 bg-inherit" style={{'--w': `${SIDEBAR_WIDTH}px`}}><div className="w-[50px] flex items-center justify-center text-xs font-bold text-orange-600 border-r border-slate-100 dark:border-slate-700">{g.machineNo}</div><div className="flex-1 flex items-center px-4 text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{g.machineName}</div></div>
                                <div className="flex-1 relative">{g.items.map(t => { const left = getOffsetX(t.start); return (<div key={t.id} className="absolute top-2 h-7 cursor-pointer group" style={{left, width: t.duration * CELL_WIDTH}} onClick={(e)=>{e.stopPropagation(); setPopupPos({x:e.clientX, y:e.clientY}); setSelectedTask(t);}}><div className={`absolute inset-0 rounded-md border ${t.color} shadow-sm flex items-center px-2 overflow-hidden`}><span className="text-[10px] font-bold truncate">{t.name}</span></div></div>) })}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {selectedTask && <Popup title="Detail Extruder" onClose={()=>setSelectedTask(null)} pos={popupPos}><div className="space-y-1"><p><strong>{selectedTask.originalName}</strong></p><p>Mesin: {selectedTask.machineNo}</p><p>Start: {selectedTask.start.toLocaleString()}</p><p>Durasi: {selectedTask.duration} Jam</p></div></Popup>}
            {isSettingsOpen && <SettingsModal onClose={()=>setIsSettingsOpen(false)} config={sheetConfig} setConfig={setSheetConfig} isDark={isDarkMode} />}
        </div>
    );
}

// === SO OUTSTANDING COMPONENT (INTERACTIVE & READ-ONLY) ===
const SoOutstanding = ({ isDarkMode, title, mode = "full" }) => {
    const [soData, setSoData] = useState([]);
    const [sheetConfig, setSheetConfig] = useState({ url: 'https://docs.google.com/spreadsheets/d/1fMkD2pPUV1rU_AXFOctdkY6ejEMMyK0VQgP_NPw1fVI/edit?usp=sharing', sheetName: 'SO OUTSTANDING' });
    const [scriptUrl, setScriptUrl] = useState("");
    const [isSyncing, setIsSyncing] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [confirmModal, setConfirmModal] = useState({ open: false, title: "", message: "", onConfirm: null, isAlertOnly: false });
    const [pasteModalOpen, setPasteModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    
    // Filter states for Marketing Mode
    const [selectedSales, setSelectedSales] = useState("All");
    const [selectedCustomer, setSelectedCustomer] = useState("All");

    const { exportToPDF } = useTablePDFExport();
    const { exportToExcel } = useExcelExport();

    const isReadOnly = mode === "read-only";

    // Definisi Kolom Lengkap
    const allColumns = [
        { key: 'noSO', label: 'No SO', width: 'min-w-[120px]' },
        { key: 'tglPesan', label: 'Tgl Pesan', width: 'min-w-[100px]' },
        { key: 'tglButuh', label: 'Deadline', width: 'min-w-[100px]' },
        { key: 'customer', label: 'Customer', width: 'min-w-[200px]', type: 'textarea' },
        { key: 'sales', label: 'Sales', width: 'min-w-[100px]' },
        { key: 'kode', label: 'Kode', width: 'min-w-[100px]' },
        { key: 'barang', label: 'Barang', width: 'min-w-[300px]', type: 'textarea' },
        { key: 'specs', label: 'Specs', width: 'min-w-[200px]', type: 'textarea' },
        { key: 'qty', label: 'Qty', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'real', label: 'Real', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'sisa', label: 'Sisa', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'stock', label: 'Stock', width: 'min-w-[100px]', align: 'text-right' },
    ];

    const marketingColumns = [
        { key: 'customer', label: 'Customer', width: 'min-w-[200px]', type: 'textarea' },
        { key: 'tglPesan', label: 'Tgl Pesan', width: 'min-w-[100px]' },
        { key: 'barang', label: 'Nama Barang', width: 'min-w-[300px]', type: 'textarea' },
        { key: 'specs', label: 'Specs', width: 'min-w-[200px]', type: 'textarea' },
        { key: 'qty', label: 'Qty', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'real', label: 'Real', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'sisa', label: 'Sisa', width: 'min-w-[100px]', align: 'text-right' },
        { key: 'sales', label: 'Sales', width: 'min-w-[100px]' },
    ];

    const columns = isReadOnly ? marketingColumns : allColumns;

    const fetchSOData = useCallback(async () => {
        if(!sheetConfig.url) return; setLoading(true);
        try {
            const idMatch = sheetConfig.url.match(/\/d\/([a-zA-Z0-9-_]+)/);
            const res = await fetch(`https://docs.google.com/spreadsheets/d/${idMatch[1]}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetConfig.sheetName)}`);
            const rows = parseSmartCSV(await res.text()).slice(1);
            setSoData(rows.map((cols, i) => ({ 
                id: i, noSO: cols[0]||"", tglPesan: cols[1]?.replace(/"/g,'')||"", tglButuh: cols[2]?.replace(/"/g,'')||"", customer: cols[3]||"", kode: cols[4]||"", barang: cols[5]||"", qty: cols[6]||"", real: cols[7]||"", sisa: cols[8]||"", harga: cols[9]||"", specs: cols[20]||"", sales: cols[21]||"", stock: cols[23]||"", checked: false
            })));
        } catch(e) { console.error(e); alert("Gagal ambil data: "+e.message); } setLoading(false);
    }, [sheetConfig]);
    useEffect(() => { fetchSOData(); }, [fetchSOData]);

    // Derive unique lists for filters
    const uniqueSales = useMemo(() => ["All", ...new Set(soData.map(d => d.sales).filter(Boolean).sort())], [soData]);
    const uniqueCustomers = useMemo(() => ["All", ...new Set(soData.map(d => d.customer).filter(Boolean).sort())], [soData]);

    const filteredData = soData.filter(d => {
        const searchMatch = JSON.stringify(d).toLowerCase().includes(searchTerm.toLowerCase());
        const salesMatch = selectedSales === "All" || d.sales === selectedSales;
        const customerMatch = selectedCustomer === "All" || d.customer === selectedCustomer;
        return searchMatch && salesMatch && customerMatch;
    });

    const handlePasteData = (text) => {
        const rawRows = parsePasteData(text);
        const newRows = rawRows.map((cols, i) => {
            if(cols.length < 1) return null;
            const cleanNum = (val) => { if(!val) return ""; const n = parseFloat(val.replace(/[^\d.-]/g, '')); return isNaN(n) ? val : n.toLocaleString('en-US'); };
            return { id: Date.now() + i + Math.random(), noSO: cols[0]||"", tglPesan: cols[1]||"", tglButuh: cols[2]||"", customer: cols[3]||"", sales: cols[4]||"", kode: cols[5]||"", barang: cols[6]||"", specs: cols[7]||"", qty: cleanNum(cols[8]), real: cleanNum(cols[9]), sisa: cleanNum(cols[10]), stock: cleanNum(cols[11]), harga: "", checked: false };
        }).filter(r => r !== null && r.noSO);
        setSoData(prev => [...prev, ...newRows]); setPasteModalOpen(false);
    };

    const handleSyncToSheet = async () => {
        if (!scriptUrl) { setConfirmModal({ open: true, title: "URL Script Kosong", message: "Masukkan URL Web App Google Script terlebih dahulu!", isAlertOnly: true, onConfirm: () => { setConfirmModal({...confirmModal, open:false}); setShowUrlInput(true); } }); return; }
        setConfirmModal({ open: true, title: "Update Google Sheet", message: "PERINGATAN: Data di Google Sheet akan DIHAPUS dan diganti dengan data ini. Lanjutkan?", onConfirm: async () => { setConfirmModal({ ...confirmModal, open: false }); await executeSync(); }, onCancel: () => setConfirmModal({ ...confirmModal, open: false }) });
    };

    const executeSync = async () => {
        setIsSyncing(true);
        const rowsPayload = soData.map(r => { const row = new Array(24).fill(""); row[0]=r.noSO; row[1]=r.tglPesan; row[2]=r.tglButuh; row[3]=r.customer; row[4]=r.kode; row[5]=r.barang; row[6]=r.qty; row[7]=r.real; row[8]=r.sisa; row[9]=r.harga; row[20]=r.specs; row[21]=r.sales; row[23]=r.stock; return row; });
        try { await fetch(scriptUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sheetName: "SO OUTSTANDING", data: rowsPayload }) }); alert("Update dikirim!"); } catch (error) { alert("Gagal kirim: " + error.message); } finally { setIsSyncing(false); }
    };

    const updateCell = (id, field, val) => {
        if (isReadOnly) return;
        setSoData(prev => prev.map(r => r.id === id ? { ...r, [field]: val } : r));
    };
    
    const toggleCheck = (id) => setSoData(prev => prev.map(r => r.id === id ? { ...r, checked: !r.checked } : r));
    const deleteSelected = () => setSoData(prev => prev.filter(r => !r.checked));

    const onExportPDF = (selectedCols) => {
        const exportCols = columns.filter(c => selectedCols.includes(c.key));
        exportToPDF(filteredData, exportCols, title || "SO Outstanding");
        setIsExportModalOpen(false);
    };

    const onExportExcel = (selectedCols) => {
        const exportCols = columns.filter(c => selectedCols.includes(c.key));
        exportToExcel(filteredData, exportCols, title || "SO Outstanding");
        setIsExportModalOpen(false);
    };

    return (
        <div className="flex-1 flex flex-col p-6 h-full overflow-hidden bg-slate-50 dark:bg-slate-900 animate-fade-in">
            <ConfirmationModal isOpen={confirmModal.open} title={confirmModal.title} message={confirmModal.message} onConfirm={confirmModal.onConfirm} onCancel={confirmModal.onCancel} isAlertOnly={confirmModal.isAlertOnly} />
            <PasteModal isOpen={pasteModalOpen} onClose={()=>setPasteModalOpen(false)} onProcess={handlePasteData} />
            <ExportModal isOpen={isExportModalOpen} onClose={()=>setIsExportModalOpen(false)} columns={columns} onExportPDF={onExportPDF} onExportExcel={onExportExcel} />
            
            <div className="flex flex-col gap-4 mb-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div><h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3"><Activity className="text-indigo-600 w-7 h-7"/> {title || "SO Outstanding"}</h2><p className="text-slate-500 text-sm mt-1 ml-10">Kelola data sales order outstanding secara realtime.</p></div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setShowUrlInput(!showUrlInput)} icon={Settings} />
                        <Button onClick={fetchSOData} size="sm" icon={loading ? Loader2 : RefreshCw} className={loading ? "animate-spin" : ""}>Ambil Data</Button>
                        
                        {!isReadOnly && (
                            <>
                                <Button variant="success" size="sm" onClick={() => setSoData([...soData, { id: Date.now(), noSO: "", checked: false }])} icon={Plus}>Baris</Button>
                                <Button variant="secondary" size="sm" onClick={() => setPasteModalOpen(true)} icon={ClipboardList}>Tempel</Button>
                                <Button variant="danger" size="sm" onClick={deleteSelected} icon={Trash2}>Hapus</Button>
                                <Button variant="primary" size="sm" onClick={handleSyncToSheet} disabled={isSyncing} icon={isSyncing ? Loader2 : UploadCloud}>Update Sheet</Button>
                            </>
                        )}
                        <Button variant="secondary" size="sm" onClick={() => setIsExportModalOpen(true)} icon={FileDown}>Eksport</Button>
                    </div>
                </div>
                
                {showUrlInput && <div className="flex gap-2 bg-amber-50 p-3 rounded-xl border border-amber-100 items-center animate-slide-in"><span className="font-bold text-xs text-amber-800 uppercase tracking-wider min-w-fit">GAS URL:</span><Input value={scriptUrl} onChange={e=>setScriptUrl(e.target.value)} placeholder="https://script.google.com/..." className="text-xs py-1.5" /><Button variant="ghost" size="sm" onClick={()=>setShowUrlInput(false)} icon={X}/></div>}
                
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input placeholder="Cari No SO, Barang, dll..." className="pl-10" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} />
                    </div>
                    {/* Special Filters for Marketing Mode */}
                    {isReadOnly && (
                        <>
                            <div className="w-full md:w-48">
                                <select className="w-full px-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-200" value={selectedSales} onChange={e => setSelectedSales(e.target.value)}>
                                    {uniqueSales.map(s => <option key={s} value={s}>{s === "All" ? "Semua Sales" : s}</option>)}
                                </select>
                            </div>
                            <div className="w-full md:w-48">
                                <select className="w-full px-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-200" value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}>
                                    {uniqueCustomers.map(c => <option key={c} value={c}>{c === "All" ? "Semua Customer" : c}</option>)}
                                </select>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <Card className="flex-1 overflow-hidden flex flex-col border-0 shadow-lg">
                <div className="overflow-auto custom-scrollbar flex-1">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-50/80 dark:bg-slate-800/80 sticky top-0 z-10 shadow-sm backdrop-blur">
                            <tr>
                                {!isReadOnly && <th className="p-3 border-b dark:border-slate-700 w-12 text-center"><input type="checkbox" className="rounded text-indigo-600 focus:ring-indigo-500" onChange={e=>setSoData(soData.map(r=>({...r, checked: e.target.checked})))}/></th>}
                                {columns.map(col => (
                                    <th key={col.key} className={`p-3 border-b dark:border-slate-700 font-bold text-slate-500 uppercase tracking-wider ${col.width} ${col.align || 'text-left'}`}>
                                        {col.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                            {filteredData.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors group">
                                    {!isReadOnly && <td className="p-2 border-r dark:border-slate-800 text-center align-top pt-3"><input type="checkbox" checked={row.checked} onChange={()=>toggleCheck(row.id)} className="rounded text-indigo-600 focus:ring-indigo-500"/></td>}
                                    {columns.map(col => (
                                        <td key={col.key} className={`p-1 border-r dark:border-slate-800 align-top ${col.width}`}>
                                            {col.type === 'textarea' ? (
                                                <AutoResizeTextarea 
                                                    className={`w-full px-2 py-1.5 bg-transparent outline-none rounded transition-colors resize-none text-slate-700 dark:text-slate-300 leading-relaxed min-h-[32px] ${!isReadOnly && 'focus:bg-white dark:focus:bg-slate-700'}`} 
                                                    value={row[col.key]} 
                                                    onChange={e=>updateCell(row.id, col.key, e.target.value)}
                                                    readOnly={isReadOnly}
                                                />
                                            ) : (
                                                <input 
                                                    className={`w-full px-2 py-1.5 bg-transparent outline-none rounded transition-colors ${col.align || 'text-left'} ${col.key === 'sisa' ? 'font-bold text-blue-600' : col.key === 'stock' ? 'font-semibold text-emerald-600' : col.key === 'tglButuh' ? 'font-bold text-rose-600' : 'text-slate-700 dark:text-slate-300'} ${!isReadOnly && 'focus:bg-white dark:focus:bg-slate-700'}`} 
                                                    value={row[col.key]} 
                                                    onChange={e=>updateCell(row.id, col.key, e.target.value)}
                                                    readOnly={isReadOnly}
                                                />
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
            <GeminiAssistant contextData={filteredData} type={title || "SO Outstanding"} headers={columns.map(c => c.label)} />
        </div>
    );
};

// === PLACEHOLDER COMPONENTS ===
const CreateSO = () => (
    <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
        <div className="p-8 bg-indigo-50 dark:bg-indigo-900/20 rounded-full shadow-inner"><FileText className="w-16 h-16 text-indigo-500"/></div>
        <div><h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Buat Sales Order</h2><p className="text-slate-500 max-w-md mx-auto">Halaman form pembuatan Sales Order (SO) sedang dalam tahap pengembangan. Fitur ini akan segera hadir.</p></div>
        <Button variant="primary" icon={Sparkles}>Beritahu Saya</Button>
    </div>
);
const CreateSP = () => (
    <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
        <div className="p-8 bg-purple-50 dark:bg-purple-900/20 rounded-full shadow-inner"><FileSignature className="w-16 h-16 text-purple-500"/></div>
        <div><h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Buat Surat Pesanan</h2><p className="text-slate-500 max-w-md mx-auto">Halaman form pembuatan Surat Pesanan (SP) sedang dalam tahap pengembangan.</p></div>
    </div>
);
const SpkLoom = () => (
    <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
        <div className="p-8 bg-orange-50 dark:bg-orange-900/20 rounded-full shadow-inner"><FileCheck className="w-16 h-16 text-orange-500"/></div>
        <div><h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">SPK LOOM</h2><p className="text-slate-500 max-w-md mx-auto">Menu ini saat ini kosong / dalam pengembangan.</p></div>
    </div>
);
const PriceCalculator = ({ type }) => (
    <div className="p-8 flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
        <div className="p-8 bg-emerald-50 dark:bg-emerald-900/20 rounded-full shadow-inner"><Calculator className="w-16 h-16 text-emerald-500"/></div>
        <div><h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Kalkulator Harga {type}</h2><p className="text-slate-500 max-w-md mx-auto">Fitur kalkulasi harga otomatis sedang disiapkan.</p></div>
    </div>
);

// === MAIN APP SHELL ===
const App = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false); 
    const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('app_users')) || [DEFAULT_ADMIN]);
    const [currentUser, setCurrentUser] = useState(null);
    const [activeMenu, setActiveMenu] = useState('LOOM');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState({ ppic: true, ppicExtruder: false, ppicLoom: false, stock: false, stockMks: false, stockRcm: false, marketing: false, marketingCalc: false, admin: false });
    
    // Change Password State
    const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

    const isMobile = useMobileDetect();
    
    // Auto-hide sidebar logic based on screen size
    useEffect(() => {
        setIsSidebarOpen(false);
    }, [isMobile]);

    const toggleTheme = () => { setIsDarkMode(!isDarkMode); document.documentElement.classList.toggle('dark'); };
    
    const toggleMenu = (key) => setExpandedMenus(p => ({...p, [key]: !p[key]}));
    const handleMenuClick = (menu) => { 
        setActiveMenu(menu); 
        setIsSidebarOpen(false); 
    };
    const checkAccess = (key) => currentUser?.role === 'admin' || currentUser?.permissions?.includes(key);

    const handleChangePassword = (newPassword) => {
        if (!currentUser) return;
        const updatedUsers = users.map(u => 
            u.id === currentUser.id ? { ...u, password: newPassword } : u
        );
        setUsers(updatedUsers);
        localStorage.setItem('app_users', JSON.stringify(updatedUsers));
        setCurrentUser({ ...currentUser, password: newPassword });
        alert("Password berhasil diubah!");
    };

    if (!isLoggedIn) return <div className={isDarkMode ? 'dark' : ''}><GlobalStyles/><LoginModal onLogin={(u)=>{setCurrentUser(u); setIsLoggedIn(true);}} users={users} /></div>;

    return (
        <div className={`flex h-screen ${isDarkMode ? 'dark bg-slate-900' : 'bg-slate-50'} font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden`}>
            <GlobalStyles />
            {/* Overlay for Sidebar (Mobile & Desktop) */}
            {isSidebarOpen && <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity animate-fade-in" onClick={() => setIsSidebarOpen(false)}/>}
            
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 h-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700 flex flex-col transition-transform duration-300 ease-in-out shadow-2xl ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 flex items-center gap-4 border-b border-slate-100 dark:border-slate-700">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none text-white font-black text-xl">M</div>
                    <div><h1 className="font-bold text-lg leading-none">MKS System</h1><p className="text-[10px] font-bold text-indigo-500 tracking-widest uppercase mt-1">Production Dashboard</p></div>
                </div>

                <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-3 mt-2">Main Menu</div>
                    
                    {/* PPIC */}
                    {(checkAccess('SO_OUTSTANDING') || checkAccess('LOOM') || checkAccess('EXTRUDER')) && (
                        <div className="space-y-1">
                            <button onClick={() => toggleMenu('ppic')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${expandedMenus.ppic ? 'bg-slate-50 text-indigo-600 dark:bg-slate-700/50 dark:text-white' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30'}`}><div className="flex items-center gap-3"><Activity className="w-5 h-5"/> PPIC</div><ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.ppic ? 'rotate-180' : ''}`}/></button>
                            {expandedMenus.ppic && (
                                <div className="pl-4 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                    {checkAccess('SO_OUTSTANDING') && <button onClick={() => handleMenuClick('SO_OUTSTANDING')} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border-l-2 transition-colors ${activeMenu === 'SO_OUTSTANDING' ? 'border-indigo-500 text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:text-indigo-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>SO Outstanding</button>}
                                    
                                    {/* Extruder Dropdown (Nested) */}
                                    {checkAccess('EXTRUDER') && (
                                        <div>
                                            <button onClick={() => toggleMenu('ppicExtruder')} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30"><span>Extruder</span><ChevronDown className={`w-3 h-3 transition-transform ${expandedMenus.ppicExtruder ? 'rotate-180' : ''}`}/></button>
                                            {expandedMenus.ppicExtruder && (
                                                <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-700 ml-2 mt-1">
                                                    <button onClick={() => handleMenuClick('EXTRUDER')} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === 'EXTRUDER' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}>Jadwal Extruder</button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {/* Loom Dropdown (Nested) */}
                                    {(checkAccess('LOOM') || checkAccess('SPK_LOOM')) && (
                                        <div>
                                            <button onClick={() => toggleMenu('ppicLoom')} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30"><span>Loom</span><ChevronDown className={`w-3 h-3 transition-transform ${expandedMenus.ppicLoom ? 'rotate-180' : ''}`}/></button>
                                            {expandedMenus.ppicLoom && (
                                                <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-700 ml-2 mt-1">
                                                    {checkAccess('LOOM') && <button onClick={() => handleMenuClick('LOOM')} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === 'LOOM' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}>Jadwal Loom</button>}
                                                    {checkAccess('SPK_LOOM') && <button onClick={() => handleMenuClick('SPK_LOOM')} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === 'SPK_LOOM' ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}>SPK Loom</button>}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* MARKETING */}
                    {(checkAccess('SALES_ORDER') || checkAccess('CREATE_SO')) && (
                         <div className="space-y-1">
                            <button onClick={() => toggleMenu('marketing')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${expandedMenus.marketing ? 'bg-slate-50 text-purple-600 dark:bg-slate-700/50 dark:text-white' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30'}`}><div className="flex items-center gap-3"><Briefcase className="w-5 h-5"/> Marketing</div><ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.marketing ? 'rotate-180' : ''}`}/></button>
                            {expandedMenus.marketing && (
                                <div className="pl-4 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                    {checkAccess('SALES_ORDER') && <button onClick={() => handleMenuClick('SALES_ORDER')} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border-l-2 transition-colors ${activeMenu === 'SALES_ORDER' ? 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>Sales Order</button>}
                                    {checkAccess('CREATE_SO') && <button onClick={() => handleMenuClick('CREATE_SO')} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border-l-2 transition-colors ${activeMenu === 'CREATE_SO' ? 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>Buat SO</button>}
                                    {checkAccess('CREATE_SP') && <button onClick={() => handleMenuClick('CREATE_SP')} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border-l-2 transition-colors ${activeMenu === 'CREATE_SP' ? 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-900/20 dark:text-purple-300' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>Buat SP</button>}
                                    
                                    {/* Hitung Harga Dropdown */}
                                    {(checkAccess('CALC_INNER') || checkAccess('CALC_KARUNG')) && (
                                        <div>
                                            <button onClick={() => toggleMenu('marketingCalc')} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30"><span>Hitung Harga</span><ChevronDown className={`w-3 h-3 transition-transform ${expandedMenus.marketingCalc ? 'rotate-180' : ''}`}/></button>
                                            {expandedMenus.marketingCalc && (
                                                <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-700 ml-2 mt-1">
                                                    {checkAccess('CALC_INNER') && <button onClick={() => handleMenuClick('CALC_INNER')} className="w-full text-left px-3 py-1.5 rounded text-[11px] font-medium text-slate-500 hover:text-purple-600">Inner</button>}
                                                    {checkAccess('CALC_KARUNG') && <button onClick={() => handleMenuClick('CALC_KARUNG')} className="w-full text-left px-3 py-1.5 rounded text-[11px] font-medium text-slate-500 hover:text-purple-600">Karung</button>}
                                                    {checkAccess('CALC_KARUNG_INNER') && <button onClick={() => handleMenuClick('CALC_KARUNG_INNER')} className="w-full text-left px-3 py-1.5 rounded text-[11px] font-medium text-slate-500 hover:text-purple-600">Karung + Inner</button>}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                         </div>
                    )}

                    {/* STOCK */}
                    {(checkAccess('STOCK_MKS') || checkAccess('STOCK_RCM')) && (
                        <div className="space-y-1">
                             <button onClick={() => toggleMenu('stock')} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${expandedMenus.stock ? 'bg-slate-50 text-emerald-600 dark:bg-slate-700/50 dark:text-white' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30'}`}><div className="flex items-center gap-3"><Package className="w-5 h-5"/> Stock</div><ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.stock ? 'rotate-180' : ''}`}/></button>
                            {expandedMenus.stock && (
                                <div className="pl-4 space-y-1 animate-in slide-in-from-top-2 duration-200">
                                    {/* MKS Nested */}
                                    {checkAccess('STOCK_MKS') && (
                                        <div>
                                            <button onClick={() => toggleMenu('stockMks')} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30"><span>MKS</span><ChevronDown className={`w-3 h-3 transition-transform ${expandedMenus.stockMks ? 'rotate-180' : ''}`}/></button>
                                            {expandedMenus.stockMks && (
                                                <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-700 ml-2 mt-1">
                                                    <button onClick={() => handleMenuClick('STOCK_MKS_BENANG')} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === 'STOCK_MKS_BENANG' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>Benang</button>
                                                    <button onClick={() => handleMenuClick('STOCK_MKS_KARUNG JADI')} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === 'STOCK_MKS_KARUNG JADI' ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>Karung Jadi</button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {/* RCM Nested */}
                                    {checkAccess('STOCK_RCM') && (
                                        <div>
                                            <button onClick={() => toggleMenu('stockRcm')} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700/30"><span>RCM</span><ChevronDown className={`w-3 h-3 transition-transform ${expandedMenus.stockRcm ? 'rotate-180' : ''}`}/></button>
                                            {expandedMenus.stockRcm && (
                                                <div className="pl-3 space-y-1 border-l border-slate-200 dark:border-slate-700 ml-2 mt-1">
                                                    {['BAHAN BAKU', 'BENANG', 'ROLL'].map(item => (
                                                        <button key={item} onClick={() => handleMenuClick(`STOCK_RCM_${item}`)} className={`w-full text-left px-3 py-1.5 rounded text-[11px] font-medium ${activeMenu === `STOCK_RCM_${item}` ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>{item}</button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                    
                    {currentUser.role === 'admin' && (
                         <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">Admin</div>
                            <button onClick={() => handleMenuClick('USER_MANAGEMENT')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeMenu === 'USER_MANAGEMENT' ? 'bg-slate-800 text-white dark:bg-slate-700' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400'}`}><Settings className="w-5 h-5"/> Manajemen User</button>
                         </div>
                    )}
                </nav>
                
                <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold shadow-md">{currentUser.username.slice(0,2).toUpperCase()}</div>
                        <div className="overflow-hidden flex-1">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{currentUser.name}</p>
                            <p className="text-xs text-slate-500 truncate capitalize">{currentUser.role}</p>
                        </div>
                        <button onClick={() => setIsChangePasswordOpen(true)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-indigo-500 transition-colors" title="Ganti Password">
                            <Key className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2"><button onClick={toggleTheme} className="flex items-center justify-center gap-2 p-2 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium">{isDarkMode ? <Sun className="w-4 h-4"/> : <Moon className="w-4 h-4"/>} {isDarkMode ? 'Light' : 'Dark'}</button><button onClick={()=>setIsLoggedIn(false)} className="flex items-center justify-center gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 border border-red-100 dark:border-red-900/30 text-xs font-medium"><LogOut className="w-4 h-4"/> Logout</button></div>
                </div>
            </aside>

            <main className={`flex-1 flex flex-col overflow-hidden relative shadow-inner transition-all duration-300`}>
                <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 lg:px-8 shrink-0">
                    <div className="flex items-center gap-3"><button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"><Menu className="w-6 h-6"/></button><h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">{activeMenu === 'LOOM' && <Activity className="text-indigo-500"/>}{activeMenu.replace(/_/g, ' ')}</h2></div>
                    <div className="flex items-center gap-4"><div className="hidden md:block text-xs text-slate-500 bg-slate-100 dark:bg-slate-700 px-3 py-1.5 rounded-full">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div></div>
                </header>
                
                <div className="flex-1 overflow-hidden relative">
                    {activeMenu === 'LOOM' ? <LoomGantt isDarkMode={isDarkMode} isMobile={isMobile} /> :
                     activeMenu === 'EXTRUDER' ? <ExtruderGantt isDarkMode={isDarkMode} isMobile={isMobile} /> :
                     activeMenu === 'SO_OUTSTANDING' ? <SoOutstanding isDarkMode={isDarkMode} /> :
                     activeMenu === 'SALES_ORDER' ? <SoOutstanding isDarkMode={isDarkMode} title="Sales Order Management" mode="read-only" /> :
                     activeMenu === 'CREATE_SO' ? <CreateSO /> :
                     activeMenu === 'CREATE_SP' ? <CreateSP /> :
                     activeMenu === 'SPK_LOOM' ? <SpkLoom /> :
                     activeMenu.startsWith('CALC') ? <PriceCalculator isDarkMode={isDarkMode} type={activeMenu.split('_')[1]} /> :
                     activeMenu === 'USER_MANAGEMENT' ? <UserManagement isDarkMode={isDarkMode} users={users} onUpdateUsers={(u)=>{setUsers(u); localStorage.setItem('app_users', JSON.stringify(u));}} currentUser={currentUser} /> :
                     <StockView activeMenu={activeMenu} isDarkMode={isDarkMode} />}
                </div>
            </main>

            <ChangePasswordModal 
                isOpen={isChangePasswordOpen} 
                onClose={() => setIsChangePasswordOpen(false)} 
                onSave={handleChangePassword} 
                currentUser={currentUser} 
            />
        </div>
    );
};

export default App;