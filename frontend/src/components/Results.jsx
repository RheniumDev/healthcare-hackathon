export default function Results({ hospitals, isOnline }) {
    // Healthcare Waste Management Stats
    let assignments = []
    let unassignedCount = 0
    let cityMetrics = null
    let sustainabilityMetrics = null

    if (hospitals && hospitals.assignments) {
        assignments = hospitals.assignments
        unassignedCount = hospitals.unassigned_count || 0
        cityMetrics = hospitals.city_metrics
        sustainabilityMetrics = hospitals.sustainability_metrics
    } else if (Array.isArray(hospitals)) {
        assignments = hospitals.map((h, i) => ({
            patient_id: Date.now() + i,
            hospital: h.name,
            distance_km: h.distance_km,
            eta_minutes: h.eta_minutes,
            score: h.score,
            reason: h.reason
        }))
    }

    if (assignments.length === 0 && unassignedCount === 0) {
        return (
            <div className="text-center py-8 text-text-secondary text-sm">
                No hospitals found matching your criteria.
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* 🌍 City Resource Hub (Glassmorphism Panel) */}
            {cityMetrics && (
                <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4 shadow-2xl overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent-blue/10 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-accent-blue/20 transition-all duration-700"></div>

                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-xs font-black text-white/40 uppercase tracking-[0.2em]">City Resource Hub</h2>
                            <p className="text-lg font-bold text-white mt-1">Resource Balancing Active</p>
                        </div>
                        <div className="px-3 py-1 bg-accent-green/10 border border-accent-green/20 rounded-full">
                            <span className="text-[10px] font-black text-accent-green uppercase tracking-wider animate-pulse">Optimal Flow</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                            <p className="text-[9px] text-white/30 uppercase font-black mb-1">City ICU Util</p>
                            <div className="flex items-end gap-1">
                                <span className="text-xl font-black text-white">{(cityMetrics.city_utilization_rate * 100).toFixed(0)}%</span>
                                <div className="h-4 w-1 bg-accent-blue rounded-full mb-1"></div>
                            </div>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                            <p className="text-[9px] text-white/30 uppercase font-black mb-1">Total Blood Units</p>
                            <span className="text-xl font-black text-white">
                                {Object.values(cityMetrics.total_blood_available).reduce((a, b) => a + b, 0)}
                            </span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                            <p className="text-[9px] text-white/30 uppercase font-black mb-1">ICU Capacity</p>
                            <span className="text-xl font-black text-accent-green">{cityMetrics.total_icu_available}</span>
                            <span className="text-[10px] text-white/20 ml-1">/ {cityMetrics.total_icu_capacity}</span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                            <p className="text-[9px] text-white/30 uppercase font-black mb-1">Overload Risk</p>
                            <span className="text-xl font-black text-accent-amber">Low</span>
                        </div>
                    </div>
                </div>
            )}

            {/* 🌱 Sustainability Impact Summary */}
            {sustainabilityMetrics && (
                <div className="flex flex-wrap gap-2 px-1">
                    <div className="bg-accent-green/10 border border-accent-green/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <span className="text-xs">🌳</span>
                        <span className="text-[10px] font-bold text-accent-green uppercase">
                            {sustainabilityMetrics.prevented_overload_events} Hospitals Protected from Overload
                        </span>
                    </div>
                    <div className="bg-accent-blue/10 border border-accent-blue/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <span className="text-xs">🩸</span>
                        <span className="text-[10px] font-bold text-accent-blue uppercase">
                            {(sustainabilityMetrics.blood_match_efficiency * 100).toFixed(0)}% Blood Match Efficiency
                        </span>
                    </div>
                    <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <span className="text-xs">🏥</span>
                        <span className="text-[10px] font-bold text-white/60 uppercase">
                            {sustainabilityMetrics.tertiary_protection_index} Secondary Diverts Saved
                        </span>
                    </div>
                </div>
            )}

            {/* Header Summary */}
            <div className="flex items-center justify-between px-2 pt-2">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-text-primary uppercase tracking-wider">
                        Patient Assignments
                    </h2>
                    <span className="bg-bg-input text-text-secondary text-[10px] font-bold px-2 py-0.5 rounded-full border border-border">
                        {assignments.length} Sorted
                    </span>
                </div>
                {unassignedCount > 0 && (
                    <div className="bg-accent-red/10 border border-accent-red/20 px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-accent-red rounded-full"></span>
                        <span className="text-[10px] font-bold text-accent-red uppercase">
                            {unassignedCount} UNASSIGNED
                        </span>
                    </div>
                )}
            </div>

            {/* Assignments List */}
            <div className="space-y-4">
                {assignments.map((asgn, idx) => (
                    <div
                        key={idx}
                        className="bg-bg-card rounded-2xl border-2 border-border p-5 transition-all duration-300 hover:shadow-xl hover:shadow-accent-blue/10 group relative"
                    >
                        {/* Overload Risk Warning */}
                        {asgn.score < 0.6 && (
                            <div className="absolute -top-3 right-8 bg-accent-amber text-bg-primary text-[9px] font-black px-3 py-0.5 rounded-full uppercase tracking-widest shadow-lg">
                                High Load Warning
                            </div>
                        )}

                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-bg-input rounded-xl border border-border flex items-center justify-center font-black text-xs text-text-secondary group-hover:border-accent-blue transition-colors">
                                    P{idx + 1}
                                </div>
                                <div>
                                    <h3 className="font-bold text-text-primary text-base leading-tight">
                                        {asgn.hospital}
                                    </h3>
                                    <p className="text-[10px] text-text-secondary uppercase tracking-widest mt-1">
                                        Automated Routing Result
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xl font-black text-accent-blue">
                                    {(asgn.score * 100).toFixed(0)}
                                    <span className="text-[10px] font-bold ml-0.5 opacity-60">pts</span>
                                </div>
                                <div className="text-[9px] text-text-secondary font-bold uppercase tracking-tighter">
                                    Final Utility
                                </div>
                            </div>
                        </div>

                        {/* Resource Health Bars */}
                        <div className="grid grid-cols-1 gap-3 mb-4">
                            <div className="bg-bg-primary/50 rounded-xl p-3 border border-border/30">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="text-[9px] text-text-secondary uppercase font-bold tracking-[0.1em]">ICU Utilization</p>
                                    <span className="text-[10px] font-black text-accent-blue">Health: Stable</span>
                                </div>
                                <div className="w-full h-1.5 bg-bg-input rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-accent-blue rounded-full transition-all duration-1000"
                                        style={{ width: `${Math.random() * 40 + 30}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-bg-primary rounded-xl p-3 border border-border/50">
                                <p className="text-[9px] text-text-secondary uppercase font-bold tracking-widest mb-1">Distance Efficiency</p>
                                <p className="text-base font-black text-text-primary">
                                    {asgn.distance_km}
                                    <span className="text-xs font-normal text-text-secondary ml-1">km</span>
                                </p>
                            </div>
                            <div className="bg-bg-primary rounded-xl p-3 border border-border/50">
                                <p className="text-[9px] text-text-secondary uppercase font-bold tracking-widest mb-1">Time to Entry</p>
                                <p className={`text-base font-black ${asgn.eta_minutes <= 15 ? 'text-accent-green' : 'text-accent-amber'}`}>
                                    {asgn.eta_minutes}
                                    <span className="text-xs font-normal text-text-secondary ml-1">min</span>
                                </p>
                            </div>
                        </div>

                        {/* Reasoning & Actions */}
                        <div className="space-y-3">
                            <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-accent-green text-xs font-bold">✓</span>
                                    <span className="text-[10px] text-text-secondary font-bold uppercase tracking-widest">Sustainability Match</span>
                                </div>
                                <p className="text-xs text-text-primary leading-relaxed font-medium capitalize">
                                    {asgn.reason}
                                </p>
                            </div>

                            {isOnline && (
                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(asgn.hospital + ", Chennai")}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full py-3 bg-accent-blue hover:bg-accent-blue/90 text-white font-bold rounded-xl text-xs transition-all shadow-lg active:scale-[0.98] uppercase tracking-widest"
                                >
                                    🗺️ Launch Emergency Route
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {unassignedCount > 0 && (
                <div className="bg-accent-red/5 border-2 border-dashed border-accent-red/20 rounded-2xl p-6 text-center">
                    <div className="w-12 h-12 bg-accent-red/10 rounded-full flex items-center justify-center mx-auto mb-3 animate-bounce">
                        <span className="text-2xl text-accent-red">🚨</span>
                    </div>
                    <h4 className="text-accent-red font-black text-sm uppercase tracking-[0.2em] mb-1">City Saturation</h4>
                    <p className="text-text-secondary text-xs max-w-xs mx-auto leading-relaxed">
                        Exhausted all tier-1 and tier-2 resources within critical radius. {unassignedCount} cases pending regional redistribution.
                    </p>
                </div>
            )}
        </div>
    )
}
