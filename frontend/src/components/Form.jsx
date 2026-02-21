import { useState } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

const SEVERITY_OPTIONS = [
    { value: 'stable', label: '🟢 Stable', color: 'text-accent-green' },
    { value: 'moderate', label: '🟡 Moderate', color: 'text-accent-amber' },
    { value: 'critical', label: '🔴 Critical', color: 'text-accent-red' },
]

const INJURY_OPTIONS = [
    { value: 'head', label: '🧠 Head / Neuro' },
    { value: 'cardiac', label: '❤️ Cardiac' },
    { value: 'orthopedic', label: '🦴 Orthopedic' },
    { value: 'general', label: '🏥 General' },
]

const BLOOD_OPTIONS = [
    { value: null, label: '❓ Unknown' },
    { value: 'O+', label: 'O+' },
    { value: 'A+', label: 'A+' },
    { value: 'B+', label: 'B+' },
    { value: 'AB+', label: 'AB+' },
]

export default function Form({ setResults, setLoading, setError, isOnline }) {
    const [isMass, setIsMass] = useState(false)
    const [lat, setLat] = useState(13.0586)
    const [lng, setLng] = useState(80.2642)
    const [patients, setPatients] = useState([
        { id: Date.now(), severity: 'moderate', injury_type: 'general', blood_group: null }
    ])

    const handleAddPatient = () => {
        setPatients([...patients, {
            id: Date.now(),
            severity: 'moderate',
            injury_type: 'general',
            blood_group: null
        }])
    }

    const handleRemovePatient = (id) => {
        if (patients.length > 1) {
            setPatients(patients.filter(p => p.id !== id))
        }
    }

    const updatePatient = (id, field, value) => {
        setPatients(patients.map(p => p.id === id ? { ...p, [field]: value } : p))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setLoading(true)
        setResults(null)

        if (!isOnline) {
            const cached = localStorage.getItem('lastResults')
            if (cached) {
                try { setResults(JSON.parse(cached)) } catch { setError('No cached results available offline') }
            } else { setError('No cached results available. Connect to network.') }
            setLoading(false)
            return
        }

        try {
            const payload = {
                location: [parseFloat(lat), parseFloat(lng)],
                patients: isMass ? patients : [patients[0]]
            }
            const response = await axios.post(`${API_URL}/recommend`, payload)
            setResults(response.data)
            localStorage.setItem('lastResults', JSON.stringify(response.data))
        } catch (err) {
            setError(err.response?.data?.detail || err.message || 'Failed to fetch recommendations')
        } finally {
            setLoading(false)
        }
    }

    const handleGetLocation = () => {
        if (!navigator.geolocation) return setError('Geolocation not supported')
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLat(pos.coords.latitude.toFixed(4))
                setLng(pos.coords.longitude.toFixed(4))
            },
            () => setError('Unable to get location')
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Location */}
            <div className="bg-bg-card rounded-2xl p-4 border border-border">
                <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                        Ambulance Location
                    </label>
                    <button type="button" onClick={handleGetLocation} className="text-xs text-accent-blue font-semibold cursor-pointer">
                        📍 Use GPS
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <input type="number" step="0.0001" value={lat} onChange={(e) => setLat(e.target.value)} className="bg-bg-input border border-border rounded-xl px-3 py-2 text-sm text-text-primary" required />
                    <input type="number" step="0.0001" value={lng} onChange={(e) => setLng(e.target.value)} className="bg-bg-input border border-border rounded-xl px-3 py-2 text-sm text-text-primary" required />
                </div>
            </div>

            {/* Mode Switch */}
            <div className="flex bg-bg-card p-1 rounded-2xl border border-border">
                <button
                    type="button"
                    onClick={() => setIsMass(false)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${!isMass ? 'bg-accent-blue text-white shadow-md' : 'text-text-secondary'}`}
                >
                    Single Emergency
                </button>
                <button
                    type="button"
                    onClick={() => setIsMass(true)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${isMass ? 'bg-accent-red text-white shadow-md' : 'text-text-secondary'}`}
                >
                    🚨 Mass Emergency
                </button>
            </div>

            {/* Patients List */}
            <div className="space-y-4">
                {(isMass ? patients : [patients[0]]).map((p, idx) => (
                    <div key={p.id} className="bg-bg-card rounded-2xl p-4 border border-border relative animate-in fade-in slide-in-from-top-2">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xs font-bold text-text-primary uppercase tracking-widest">
                                Patient #{idx + 1} {p.severity === 'critical' && '⚠️'}
                            </h3>
                            {isMass && patients.length > 1 && (
                                <button type="button" onClick={() => handleRemovePatient(p.id)} className="text-[10px] text-accent-red font-bold hover:underline cursor-pointer">
                                    REMOVE
                                </button>
                            )}
                        </div>

                        {/* Severity */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                            {SEVERITY_OPTIONS.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => updatePatient(p.id, 'severity', opt.value)}
                                    className={`py-2 px-1 rounded-xl text-[11px] font-bold border-2 transition-all
                                        ${p.severity === opt.value ? 'bg-accent-blue/10 border-accent-blue text-accent-blue' : 'bg-bg-input border-transparent text-text-secondary'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        {/* Injury Table Layout for compact UI */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] text-text-secondary uppercase mb-1">Injury Type</label>
                                <select
                                    value={p.injury_type}
                                    onChange={(e) => updatePatient(p.id, 'injury_type', e.target.value)}
                                    className="w-full bg-bg-input border border-border rounded-xl px-2 py-2 text-xs text-text-primary"
                                >
                                    {INJURY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-text-secondary uppercase mb-1">Blood Group (Optional)</label>
                                <select
                                    value={p.blood_group || ''}
                                    onChange={(e) => updatePatient(p.id, 'blood_group', e.target.value || null)}
                                    className="w-full bg-bg-input border border-border rounded-xl px-2 py-2 text-xs text-text-primary"
                                >
                                    {BLOOD_OPTIONS.map(o => <option key={o.value} value={o.value || ''}>{o.label}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                ))}

                {isMass && (
                    <button
                        type="button"
                        onClick={handleAddPatient}
                        className="w-full py-3 border-2 border-dashed border-border rounded-2xl text-xs font-bold text-text-secondary hover:border-accent-blue hover:text-accent-blue transition-all cursor-pointer"
                    >
                        + Add Another Patient
                    </button>
                )}
            </div>

            {/* Submit */}
            <button
                type="submit"
                className={`w-full py-4 rounded-2xl text-base font-bold text-white shadow-lg transition-all active:scale-[0.98] cursor-pointer
                    ${isMass ? 'bg-accent-red shadow-accent-red/20' : 'bg-accent-blue shadow-accent-blue/20'}`}
            >
                {isMass ? `� Route ${patients.length} Patients` : '🚑 Find Best Hospital'}
            </button>
        </form>
    )
}
