import React, { useState, useEffect } from 'react';
import { verifyApi } from '../services/api';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  ShieldCheck,
  AlertOctagon,
  Layers,
  CheckCircle2,
  Clock,
  Search,
  Activity,
} from 'lucide-react';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await verifyApi.getAnalytics();
      setData(res);
    } catch (err) {
      console.error('Failed to load analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="glass-panel p-10 rounded-2xl max-w-md mx-auto space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin mx-auto" />
          <p className="text-slate-300 text-sm font-medium">
            Loading FactShield system analytics dashboard...
          </p>
        </div>
      </div>
    );
  }

  const {
    totalQueries,
    totalClaims,
    verifiedClaims,
    contradictedClaims,
    avgConfidence,
    statusDistribution,
    confidenceTrend,
    activityOverTime,
    sourceUsage,
    recentActivity,
  } = data;

  const tooltipStyle = {
    backgroundColor: '#0A1122',
    borderColor: '#1E3A8A',
    borderRadius: '12px',
    color: '#F8FAFC',
    fontSize: '12px',
    boxShadow: '0 10px 25px rgba(2, 6, 23, 0.7)',
  };

  return (
    <div className="space-y-8 py-7 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Analytics & Metrics Dashboard
            </h1>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm">
            Quantitative verification telemetry, hallucination distribution, and knowledge retrieval metrics.
          </p>
        </div>

        <div className="inline-flex items-center space-x-2 bg-blue-950/60 border border-blue-500/30 px-4 py-2 rounded-xl text-blue-300 text-xs font-semibold self-start md:self-auto">
          <Activity className="w-4 h-4 text-sky-400" />
          <span>System Evaluation Metrics</span>
        </div>
      </div>

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Queries Verified
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400">
              <Search className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{totalQueries}</div>
          <p className="text-[11px] text-slate-400">Total prompts audited</p>
        </div>

        <div className="glass-card glass-card-hover p-5 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Claims Checked
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 flex items-center justify-center text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-sky-400 font-mono">{totalClaims}</div>
          <p className="text-[11px] text-slate-400">Extracted propositions</p>
        </div>

        <div className="glass-card glass-card-hover p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              Verified Claims
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">
            {verifiedClaims}
          </div>
          <p className="text-[11px] text-emerald-300/75">Supported by evidence</p>
        </div>

        <div className="glass-card glass-card-hover p-5 rounded-2xl border border-red-500/30 bg-red-950/15 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider">
              Hallucinations
            </span>
            <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center text-red-400">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-red-400 font-mono">
            {contradictedClaims}
          </div>
          <p className="text-[11px] text-red-300/75">Contradictions flagged</p>
        </div>

        <div className="glass-card glass-card-hover p-5 rounded-2xl border border-blue-500/30 bg-blue-950/20 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">
              Avg Confidence
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-300 font-mono">{avgConfidence}%</div>
          <p className="text-[11px] text-blue-300/75">Across all responses</p>
        </div>
      </div>

      {/* RECHARTS SECTION GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Verification Results Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>1. Verification Claim Classification</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">NLI Breakdown</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Confidence Score Trend */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span>2. Average Confidence Score Trend</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Weekly %</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={confidenceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="day" stroke="#64748B" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748B" domain={[50, 100]} tick={{ fontSize: 12 }} />
                <RechartsTooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#38BDF8"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563EB', stroke: '#38BDF8', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#60A5FA' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Verification Activity Over Time */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>3. Verification Activity Over Time</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Queries vs Claims</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" stroke="#64748B" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 12 }} />
                <RechartsTooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="queries" fill="#2563EB" radius={[4, 4, 0, 0]} name="Queries" />
                <Bar dataKey="claims" fill="#38BDF8" radius={[4, 4, 0, 0]} name="Extracted Claims" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Source Usage */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>4. Knowledge Source Utilization</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">RAG Hits</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceUsage} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis type="number" stroke="#64748B" tick={{ fontSize: 12 }} />
                <YAxis
                  dataKey="source"
                  type="category"
                  stroke="#94A3B8"
                  width={125}
                  tick={{ fontSize: 11 }}
                />
                <RechartsTooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="count"
                  fill="#10B981"
                  radius={[0, 6, 6, 0]}
                  name="References Retrieved"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* RECENT VERIFICATION ACTIVITY TABLE */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Recent Verification Activity Feed</h3>
          <span className="text-xs font-mono text-slate-400">Latest Audits</span>
        </div>

        <div className="divide-y divide-slate-800/70 rounded-xl border border-slate-800/80 bg-navy-950/40 overflow-hidden">
          {recentActivity.map((act) => (
            <div
              key={act.id}
              className="py-3.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-navy-800/40 transition-colors"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate">{act.query}</p>
                <p className="text-xs text-slate-400">{act.date}</p>
              </div>
              <div className="flex items-center space-x-3 flex-shrink-0">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                    act.status === 'Supported'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : act.status === 'Contradicted'
                      ? 'bg-red-500/15 text-red-300 border-red-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {act.status}
                </span>
                <span className="text-xs font-mono font-bold text-slate-200 bg-navy-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  {act.score}% Score
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
