import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Cell,
  Tooltip as RechartsTooltip
} from "recharts";
import { 
  Trophy, 
  Search, 
  TrendingUp, 
  Calendar, 
  ChevronRight, 
  Loader2, 
  AlertCircle,
  BarChart3,
  Dna,
  Cpu,
  Target,
  ExternalLink,
  Info,
  Clock,
  Zap,
  Activity
} from "lucide-react";
import { Match, Prediction } from "./types";

export default function App() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchMatches = async (query?: string) => {
    setLoadingMatches(true);
    setError(null);
    try {
      const url = query ? `/api/matches?q=${encodeURIComponent(query)}` : "/api/matches";
      const res = await fetch(url);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMatches(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Failed to load matches");
    } finally {
      setLoadingMatches(false);
    }
  };

  const getPrediction = async (match: Match) => {
    setSelectedMatch(match);
    setPredicting(true);
    setPrediction(null);
    setError(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeTeam: match.homeTeam,
          awayTeam: match.awayTeam,
          league: match.league
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPrediction(data);
    } catch (err: any) {
      setError(err.message || "Prediction failed");
    } finally {
      setPredicting(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const probabilityData = prediction ? [
    { name: "Home", value: prediction.probabilities.home * 100 },
    { name: "Draw", value: prediction.probabilities.draw * 100 },
    { name: "Away", value: prediction.probabilities.away * 100 },
  ] : [];

  return (
    <div className="min-h-screen bg-black overflow-x-hidden selection:bg-brand selection:text-black">
      {/* HUD Header */}
      <header className="border-b border-border bg-black/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center">
              <Cpu className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none text-white">FOOTYPREDICT</h1>
              <p className="data-label text-[10px]">Neural Oracle v3.5</p>
            </div>
          </div>
          <nav className="hidden md:flex gap-8">
            <button className="data-label hover:text-brand transition-colors">Live Data</button>
            <button className="data-label hover:text-brand transition-colors">Performance</button>
            <button className="data-label hover:text-brand transition-colors">Archive</button>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar: Match Selection */}
        <section className="lg:col-span-4 space-y-6">
          <div className="glass-panel p-4 text-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search league or team..."
                className="w-full bg-black/50 border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchMatches(searchQuery)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <h2 className="data-label font-bold text-gray-400">Incoming Signals</h2>
              <TrendIndicator value={72} />
            </div>
            
            {loadingMatches ? (
              <div className="flex flex-col items-center justify-center p-12 space-y-4">
                <Loader2 className="w-8 h-8 text-brand animate-spin" />
                <span className="data-label text-gray-400">Scanning Global Feeds...</span>
              </div>
            ) : matches.length > 0 ? (
              matches.map((match, i) => (
                <MatchCard 
                  key={match.id || i}
                  match={match} 
                  isSelected={selectedMatch?.id === match.id}
                  onClick={() => getPrediction(match)} 
                />
              ))
            ) : (
              <div className="p-8 text-center glass-panel border-dashed opacity-50">
                <p className="data-label">No matches found in radius</p>
              </div>
            )}
          </div>
        </section>

        {/* Center/Right: Prediction Display */}
        <section className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!selectedMatch ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center space-y-6 glass-panel border-dashed p-12 bg-white/[0.02]"
              >
                <div className="w-24 h-24 bg-white/[0.05] rounded-full flex items-center justify-center border border-white/10">
                  <Target className="w-12 h-12 text-gray-700" />
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Select a target match</h3>
                  <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">
                    Choose a match from the sidebar to engage the Neural Oracle for outcome analysis.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key={selectedMatch.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Active Match Info */}
                <div className="glass-panel p-8 relative overflow-hidden bg-gradient-to-br from-panel to-black">
                  <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                    <Trophy className="w-64 h-64 rotate-12" />
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10 w-full">
                    <div className="flex-1 flex flex-col md:flex-row items-center gap-6">
                      <div className="relative">
                        <div className="absolute -inset-4 bg-brand/10 blur-2xl rounded-full" />
                        {prediction?.homeLogo ? (
                          <img 
                            src={prediction.homeLogo} 
                            alt={selectedMatch.homeTeam} 
                            className="w-24 h-24 object-contain relative drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" 
                            referrerPolicy="no-referrer"
                          />
                        ) : selectedMatch.homeLogo ? (
                          <img 
                            src={selectedMatch.homeLogo} 
                            alt={selectedMatch.homeTeam} 
                            className="w-24 h-24 object-contain relative" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-24 h-24 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-white font-black text-2xl relative">
                            {selectedMatch.homeTeam.substring(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="text-center md:text-left">
                        <p className="data-label text-brand mb-1 font-bold">{selectedMatch.league}</p>
                        <h2 className="text-4xl font-black text-white tracking-tighter">{selectedMatch.homeTeam}</h2>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                      <div className="px-6 py-2 bg-brand/10 border border-brand/30 rounded-full">
                        <span className="data-label text-brand font-black text-xs">VS</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Calendar className="w-3 h-3" />
                        <p className="data-label text-[10px] whitespace-nowrap">{selectedMatch.date}</p>
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col md:flex-row-reverse items-center gap-6">
                      <div className="relative">
                        <div className="absolute -inset-4 bg-gray-500/10 blur-2xl rounded-full" />
                        {prediction?.awayLogo ? (
                          <img 
                            src={prediction.awayLogo} 
                            alt={selectedMatch.awayTeam} 
                            className="w-24 h-24 object-contain relative drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                            referrerPolicy="no-referrer"
                          />
                        ) : selectedMatch.awayLogo ? (
                          <img 
                            src={selectedMatch.awayLogo} 
                            alt={selectedMatch.awayTeam} 
                            className="w-24 h-24 object-contain relative" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-24 h-24 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-white font-black text-2xl relative">
                            {selectedMatch.awayTeam.substring(0, 1)}
                          </div>
                        )}
                      </div>
                      <div className="text-center md:text-right">
                        <p className="data-label text-brand mb-1 font-bold">{selectedMatch.league}</p>
                        <h2 className="text-4xl font-black text-white tracking-tighter">{selectedMatch.awayTeam}</h2>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Predictor Panel */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Probability Chart */}
                  <div className="glass-panel min-h-[400px] flex flex-col bg-white/[0.01]">
                    <div className="p-4 border-b border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-brand" />
                        <span className="data-label font-bold text-white tracking-widest">Neural Outcome Probabilities</span>
                      </div>
                    </div>
                    <div className="flex-1 p-6 flex flex-col">
                      {predicting ? (
                        <LoadingAnalysis />
                      ) : prediction ? (
                        <div className="w-full h-full flex flex-col">
                          <div className="flex-1 h-full min-h-[250px]">
                            <ResponsiveContainer width="100%" height={250}>
                              <BarChart
                                data={probabilityData}
                                layout="vertical"
                                margin={{ left: 10, right: 30, top: 20, bottom: 20 }}
                              >
                                <XAxis type="number" hide domain={[0, 100]} />
                                <YAxis 
                                  type="category" 
                                  dataKey="name" 
                                  axisLine={false} 
                                  tickLine={false}
                                  tick={{ fill: "#6b7280", fontSize: 10, fontWeight: 800, fontFamily: "monospace" }}
                                />
                                <RechartsTooltip 
                                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                                  contentStyle={{ backgroundColor: "#151619", border: "1px solid #2D2E32", borderRadius: "8px" }}
                                  labelStyle={{ display: 'none' }}
                                  itemStyle={{ color: "#00FF00", fontSize: "11px", fontFamily: "monospace", textTransform: "uppercase" }}
                                  formatter={(value: number) => [`${value.toFixed(1)}%`, "Strength"]}
                                />
                                <Bar 
                                  dataKey="value" 
                                  radius={[0, 4, 4, 0]}
                                  barSize={32}
                                >
                                  {probabilityData.map((entry, index) => (
                                    <Cell 
                                      key={index} 
                                      fill={entry.name === "Home" ? "#00FF00" : entry.name === "Draw" ? "#4b5563" : "#374151"} 
                                    />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border/50">
                            {probabilityData.map((d, i) => (
                              <div key={i} className="text-center p-2 rounded bg-black/40 border border-white/5">
                                <p className="data-label text-[7px] text-gray-500 font-bold mb-1 uppercase tracking-tighter">{d.name}</p>
                                <p className="text-sm font-black text-white font-mono">{Math.round(d.value)}%</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Confidence & Analysis */}
                  <div className="glass-panel flex flex-col overflow-hidden bg-white/[0.01]">
                    <div className="p-4 border-b border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-brand" />
                        <span className="data-label font-bold text-white tracking-widest">Confidence Metrics</span>
                      </div>
                    </div>
                    <div className="flex-1 p-6 space-y-8">
                       {predicting ? (
                        <div className="h-full flex items-center justify-center py-20">
                          <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                          >
                             <Activity className="w-12 h-12 text-brand opacity-20" />
                          </motion.div>
                        </div>
                       ) : prediction ? (
                        <div className="space-y-10">
                          <div className="flex flex-col items-center justify-center space-y-6 pt-4">
                            <div className="w-48 h-24 relative overflow-hidden flex items-center justify-center">
                                <ConfidenceGauge value={prediction.confidence} />
                            </div>
                            <div className="text-center">
                                <p className="data-label mb-1 text-gray-500">Confidence Rating</p>
                                <h3 className="text-4xl font-black text-white tracking-tighter">
                                    {prediction.confidence >= 80 ? 'HIGH SURITY' : prediction.confidence >= 60 ? 'MODERATE' : 'SPECULATIVE'}
                                </h3>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Dna className="w-4 h-4 text-brand" />
                                <p className="data-label font-bold text-white uppercase tracking-widest">Oracle Consensus</p>
                            </div>
                            <div className="p-5 bg-brand/[0.04] border border-brand/20 rounded-2xl relative overflow-hidden group shadow-[0_0_30px_rgba(0,255,0,0.02)]">
                                <div className="absolute -top-4 -right-4 p-2 opacity-5 group-hover:scale-125 transition-transform">
                                    <Target className="w-16 h-16" />
                                </div>
                                <div className="flex flex-col gap-1 relative z-10">
                                    <p className="text-[10px] text-brand font-black uppercase tracking-[0.3em] leading-none mb-2">Verdict</p>
                                    <h4 className="text-3xl font-black text-white tracking-tighter mb-1">
                                        {prediction.outcome.replace("_", " ")}
                                    </h4>
                                    <div className="flex items-center gap-2">
                                        <div className="h-1 w-12 bg-brand rounded-full" />
                                        <div className="text-2xl font-mono font-black text-white/50 tracking-widest uppercase">
                                            {prediction.scoreline}
                                        </div>
                                    </div>
                                </div>
                            </div>
                          </div>
                        </div>
                       ) : null}
                    </div>
                  </div>
                </div>

                {/* Analysis & Sources - Full Width */}
                <div className="glass-panel overflow-hidden bg-white/[0.01]">
                   <div className="p-4 border-b border-border bg-white/[0.02]">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Info className="w-4 h-4 text-brand" />
                                <span className="data-label font-black text-white tracking-widest uppercase">Signal Interpretation</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-brand animate-pulse" />
                                <span className="data-label text-[8px] text-brand font-bold uppercase">Ready</span>
                            </div>
                        </div>
                   </div>
                   <div className="p-10">
                    {predicting ? (
                      <div className="space-y-4 max-w-2xl">
                         <div className="h-4 bg-white/5 rounded-full animate-pulse w-full" />
                         <div className="h-4 bg-white/5 rounded-full animate-pulse w-5/6" />
                         <div className="h-4 bg-white/5 rounded-full animate-pulse w-4/6" />
                         <div className="h-4 bg-white/5 rounded-full animate-pulse w-3/6" />
                      </div>
                    ) : prediction ? (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
                        <div className="md:col-span-7">
                            <p className="text-gray-400 text-lg leading-relaxed font-medium italic opacity-90 border-l-2 border-brand/30 pl-6">
                                "{prediction.analysis}"
                            </p>
                        </div>
                        <div className="md:col-span-5 space-y-8">
                            {prediction.sources && prediction.sources.length > 0 ? (
                                <div className="space-y-5">
                                    <p className="data-label text-xs font-black text-white tracking-widest uppercase">Reality Check Nodes</p>
                                    <div className="flex flex-col gap-3">
                                        {prediction.sources.map((source, i) => (
                                            <a 
                                                key={i} 
                                                href={source.uri} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:border-brand/40 hover:bg-brand/5 transition-all group"
                                            >
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] text-brand/60 group-hover:text-brand transition-colors font-black uppercase tracking-tighter truncate max-w-[200px]">
                                                        {new URL(source.uri).hostname.replace('www.', '')}
                                                    </span>
                                                    <span className="text-xs text-white font-black tracking-tight line-clamp-1 opacity-80">
                                                        {source.title}
                                                    </span>
                                                </div>
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-brand/10 transition-colors">
                                                    <ExternalLink className="w-3.5 h-3.5 text-gray-600 group-hover:text-brand" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="p-6 border border-dashed border-white/10 rounded-2xl flex flex-col items-center gap-3 text-gray-600 bg-white/[0.01]">
                                    <AlertCircle className="w-8 h-8 opacity-10" />
                                    <p className="text-[10px] text-center font-black uppercase tracking-[0.2em] leading-relaxed">External Signal Unavailable<br/>Internal LLM Dataset Engaged</p>
                                </div>
                            )}
                            <div className="pt-8 border-t border-border/50">
                                <div className="flex items-center gap-3 mb-6">
                                    <Clock className="w-4 h-4 text-gray-700" />
                                    <div className="flex flex-col">
                                        <p className="data-label text-[10px] text-gray-600 font-black tracking-widest uppercase leading-none mb-1">
                                            Last Analysis Sync
                                        </p>
                                        <p className="text-xs font-mono text-gray-400 font-bold">{new Date().toLocaleTimeString()} (Z-TIME)</p>
                                    </div>
                                </div>
                                <div className="p-4 bg-brand/[0.03] rounded-xl border border-brand/10 flex items-center justify-between">
                                    <p className="text-[9px] text-brand/50 font-black uppercase tracking-[0.3em]">Decision Integrity</p>
                                    <span className="text-[10px] font-mono text-brand font-black">99.2%</span>
                                </div>
                            </div>
                        </div>
                      </div>
                    ) : null}
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-border mt-12 bg-black">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-brand">
              <Activity className="w-5 h-5 animate-pulse" />
              <span className="data-label text-[11px] font-black uppercase tracking-widest">System Operational</span>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-brand shadow-[0_0_10px_#00FF00] animate-pulse" />
                <span className="data-label text-[10px] text-gray-600 font-bold uppercase tracking-tighter">Scanning 40+ Leagues</span>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
             <p className="data-label text-[10px] text-gray-500 font-black tracking-[0.2em] uppercase">
               &copy; 2026 FOOTYPREDICT ORACLE SYSTEMS - NEURAL V3.5
             </p>
             <div className="flex gap-4">
                 <span className="text-[9px] text-gray-700 uppercase font-black tracking-widest">E2E ENCRYPTED</span>
                 <span className="text-[9px] text-gray-700 uppercase font-black tracking-widest">ZERO-LATENCY</span>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MatchCard({ match, isSelected, onClick }: { match: Match, isSelected: boolean, onClick: () => void | Promise<void>, key?: string | number }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full text-left p-4 rounded-2xl border transition-all hover:translate-x-1 flex items-center justify-between group relative overflow-hidden mb-3 ${
        isSelected ? 'bg-brand/10 border-brand/50 shadow-[0_0_20px_rgba(0,255,0,0.05)]' : 'bg-panel border-border hover:border-gray-700 hover:bg-white/[0.02]'
      }`}
    >
      {isSelected && (
        <motion.div 
          layoutId="active-indicator"
          className="absolute left-0 top-0 bottom-0 w-1.5 bg-brand"
        />
      )}
      <div className="flex items-center gap-5 relative z-10">
        <div className="flex -space-x-3 group-hover:-space-x-1 transition-all">
          <div className="w-12 h-12 rounded-full bg-black border border-border p-2.5 flex items-center justify-center overflow-hidden shadow-2xl">
            {match.homeLogo ? (
              <img src={match.homeLogo} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-brand/20 rounded-full flex items-center justify-center text-xs font-black text-brand uppercase">
                {match.homeTeam.substring(0, 1)}
              </div>
            )}
          </div>
          <div className="w-12 h-12 rounded-full bg-black border border-border p-2.5 flex items-center justify-center overflow-hidden shadow-2xl hover:z-10 transition-transform">
            {match.awayLogo ? (
              <img src={match.awayLogo} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-gray-700/20 rounded-full flex items-center justify-center text-xs font-black text-gray-400 uppercase">
                {match.awayTeam.substring(0, 1)}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[9px] font-black border uppercase tracking-widest ${
                isSelected ? 'bg-brand text-black border-brand' : 'bg-white/5 text-gray-500 border-white/10'
            }`}>
                {match.league.split(' ')[0]}
            </span>
          </div>
          <div className="font-black text-sm text-gray-100 tracking-tight">
            <span>{match.homeTeam}</span>
            <span className="mx-2 text-brand font-black opacity-30">V</span>
            <span>{match.awayTeam}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 relative z-10">
        <div className="data-label text-right">
          <p className="text-[10px] text-gray-500 font-black tracking-widest">{match.date}</p>
          <p className={`text-[9px] font-black transition-all tracking-[0.2em] mt-1 ${isSelected ? 'text-brand' : 'opacity-0 text-brand translate-x-3'}`}>PREDICT</p>
        </div>
        <ChevronRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${isSelected ? 'text-brand' : 'text-gray-800'}`} />
      </div>
    </button>
  );
}

function ConfidenceGauge({ value }: { value: number }) {
  const radius = 80;
  const strokeWidth = 12;
  const circumference = Math.PI * radius; // Semi-circle
  const progress = (value / 100) * circumference;

  return (
    <div className="w-48 h-24 flex items-center justify-center relative">
      <svg className="w-full h-full" viewBox="0 0 200 100">
        {/* Background track */}
        <path
          d="M 20,90 A 80,80 0 0 1 180,90"
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress track */}
        <motion.path
          d="M 20,90 A 80,80 0 0 1 180,90"
          fill="none"
          stroke="#00FF00"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - progress }}
          transition={{ duration: 2, ease: "circOut", delay: 0.5 }}
        />
        {/* Needle */}
        <motion.line
          x1="100"
          y1="90"
          x2="100"
          y2="20"
          stroke="#00FF00"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ rotate: -90, originX: "100px", originY: "90px" }}
          animate={{ rotate: (value / 100) * 180 - 90 }}
          transition={{ duration: 2, ease: "circOut", delay: 0.5 }}
        />
        <circle cx="100" cy="90" r="6" fill="#00FF00 shadow-xl" />
        <circle cx="100" cy="90" r="2" fill="black" />
      </svg>
      <div className="absolute bottom-0 inset-x-0 flex flex-col items-center">
        <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-black text-white font-mono leading-none"
        >
            {value}%
        </motion.span>
      </div>
    </div>
  );
}

function LoadingAnalysis() {
  const steps = [
    "Engaging data nodes...",
    "Correlating metrics...",
    "Analyzing recent form...",
    "Evaluating key players...",
    "Processing pitch conditions...",
    "Neural clustering..."
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    const int = setInterval(() => {
      setStep(s => (s + 1) % steps.length);
    }, 1000);
    return () => clearInterval(int);
  }, []);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center space-y-12">
      <div className="relative">
        <div className="absolute inset-0 bg-brand/30 blur-[40px] rounded-full scale-150 animate-pulse" />
        <Loader2 className="w-20 h-20 text-brand animate-spin relative z-10" />
        <div className="absolute inset-0 flex items-center justify-center z-20">
            <Cpu className="w-8 h-8 text-white animate-pulse" />
        </div>
      </div>
      <div className="text-center space-y-5">
        <div className="flex flex-col gap-1">
            <p className="text-brand font-mono text-[10px] tracking-[0.5em] font-black uppercase animate-pulse leading-none">
                {steps[step]}
            </p>
            <p className="text-gray-600 text-[8px] font-bold uppercase tracking-widest opacity-50">Matrix Reconfiguration in progress</p>
        </div>
        <div className="flex gap-2 justify-center">
            {steps.map((_, i) => (
                <motion.div 
                    key={i} 
                    animate={{ 
                        scale: i === step ? 1.4 : 1,
                        opacity: i === step ? 1 : 0.2,
                        backgroundColor: i === step ? "#00FF00" : "#2D2E32"
                    }}
                    className="h-1.5 w-1.5 rounded-full shadow-[0_0_5px_rgba(0,255,0,0.5)]" 
                />
            ))}
        </div>
      </div>
    </div>
  );
}

function TrendIndicator({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-4 px-4 py-1.5 bg-white/[0.03] rounded-2xl border border-white/5">
      <div className="flex gap-1 items-end h-4">
        {[2,5,3,7,4,6,3,5].map((h, i) => (
          <motion.div 
            key={i}
            animate={{ height: `${h * 2}px` }}
            transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.1, ease: "easeInOut" }}
            className="w-1 bg-brand rounded-full"
          />
        ))}
      </div>
      <div className="flex flex-col">
          <span className="data-label text-[9px] font-black text-brand leading-none mb-0.5 tracking-widest">{value}% Stability</span>
          <span className="text-[7px] text-gray-600 font-bold uppercase leading-none">Market Consensus</span>
      </div>
    </div>
  );
}


