import React, { useState, useEffect } from 'react';
import { verifyApi } from '../services/api';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
  BarChart, Bar
} from 'recharts';
import { BarChart3, TrendingUp, ShieldCheck, AlertOctagon, HelpCircle, Layers, CheckCircle2, Clock } from 'lucide-react';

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
      <div className="p-12 text-center text-slate-400 text-sm">
        Loading FactShield system analytics dashboard...
      </div>
    );
  }

  const {
    totalQueries,
    totalClaims,
    verifiedClaims,
    contradictedClaims,
    uncertainClaims,
    avgConfidence,
    statusDistribution,
    confidenceTrend,
    activityOverTime,
    sourceUsage,
    recentActivity
  } = data;

  return (
    <div className="space-y-10 py-6 max-w-7xl mx-auto px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <BarChart3 className="w-7 h-7 text-purple-400" />
            <h1 className="text-3xl font-extrabold text-white">Analytics & Metrics Dashboard</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Real-time quantitative performance analytics, hallucination distribution, and knowledge retrieval metrics.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-purple-950/40 border border-purple-800/60 px-3.5 py-2 rounded-xl text-purple-300 text-xs font-semibold">
          <TrendingUp className="w-4 h-4 text-purple-400" />
          <span>College Viva Presentation Mode Active</span>
        </div>
      </div>

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1 */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2 flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Queries Verified</span>
          <div className="text-3xl font-extrabold text-white font-mono">{totalQueries}</div>
          <p className="text-[11px] text-slate-500">Total prompts audited</p>
        </div>

        {/* Card 2 */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2 flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Claims Checked</span>
          <div className="text-3xl font-extrabold text-blue-400 font-mono">{totalClaims}</div>
          <p className="text-[11px] text-slate-500">Extracted propositions</p>
        </div>

        {/* Card 3 */}
        <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-2 flex flex-col justify-between">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Verified Claims</span>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">{verifiedClaims}</div>
          <p className="text-[11px] text-emerald-300/70">Supported by evidence</p>
        </div>

        {/* Card 4 */}
        <div className="glass-card p-5 rounded-2xl border border-red-500/30 bg-red-950/20 space-y-2 flex flex-col justify-between">
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Hallucinations</span>
          <div className="text-3xl font-extrabold text-red-400 font-mono">{contradictedClaims}</div>
          <p className="text-[11px] text-red-300/70">Contradictions flagged</p>
        </div>

        {/* Card 5 */}
        <div className="glass-card p-5 rounded-2xl border border-purple-500/30 bg-purple-950/20 space-y-2 flex flex-col justify-between">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Avg Confidence</span>
          <div className="text-3xl font-extrabold text-purple-300 font-mono">{avgConfidence}%</div>
          <p className="text-[11px] text-purple-300/70">Across all responses</p>
        </div>
      </div>

      {/* RECHARTS SECTION GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Verification Results Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>1. Verification Claim Classification Breakdown</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Confidence Score Trend */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            <span>2. Average Confidence Score Trend</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={confidenceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="day" stroke="#64748B" />
                <YAxis stroke="#64748B" domain={[50, 100]} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                />
                <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Verification Activity Over Time */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>3. Verification System Activity Over Time</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="date" stroke="#64748B" />
                <YAxis stroke="#64748B" />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                />
                <Bar dataKey="queries" fill="#6366F1" radius={[4, 4, 0, 0]} name="Queries" />
                <Bar dataKey="claims" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Extracted Claims" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Source Usage */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span>4. Knowledge Source Utilization</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceUsage} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis type="number" stroke="#64748B" />
                <YAxis dataKey="source" type="category" stroke="#64748B" width={120} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                />
                <Bar dataKey="count" fill="#10B981" radius={[0, 4, 4, 0]} name="References Retrieved" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* RECENT VERIFICATION ACTIVITY TABLE */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white">Recent Verification Activity Feed</h3>

        <div className="divide-y divide-slate-800/80">
          {recentActivity.map((act) => (
            <div key={act.id} className="py-3.5 flex items-center justify-between hover:bg-slate-800/30 px-3 rounded-lg transition-colors">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-100">{act.query}</p>
                <p className="text-xs text-slate-400">{act.date}</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded border ${
                  act.status === 'Supported'
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                    : act.status === 'Contradicted'
                    ? 'bg-red-950 text-red-400 border-red-800'
                    : 'bg-amber-950 text-amber-400 border-amber-800'
                }`}>
                  {act.status}
                </span>
                <span className="text-xs font-mono font-bold text-slate-300">{act.score}% Score</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
