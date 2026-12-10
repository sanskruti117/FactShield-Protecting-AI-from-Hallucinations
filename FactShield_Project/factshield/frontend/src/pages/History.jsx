import React, { useState, useEffect } from 'react';
import { verifyApi } from '../services/api';
import DetailModal from '../components/DetailModal';
import { History as HistoryIcon, Search, Filter, Trash2, Eye, Calendar, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, ArrowUpDown } from 'lucide-react';

export default function History() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'supported', 'hallucinated', 'uncertain'
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest', 'oldest', 'confidence'
  const [selectedDetail, setSelectedDetail] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await verifyApi.getHistory();
      setHistoryList(data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this verification record?')) return;
    try {
      await verifyApi.deleteHistoryItem(id);
      setHistoryList(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // Filter & Search Logic
  const filteredList = historyList.filter(item => {
    const q = (item.question || item.generatedResponse || '').toLowerCase();
    const matchesSearch = q.includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'supported') {
      return (item.claims || []).some(c => (c.status || '').toLowerCase() === 'supported');
    }
    if (statusFilter === 'hallucinated') {
      return (item.claims || []).some(c => (c.status || '').toLowerCase() === 'contradicted');
    }
    if (statusFilter === 'uncertain') {
      return (item.claims || []).some(c => (c.status || '').toLowerCase() === 'uncertain');
    }
    return true;
  }).sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    if (sortOrder === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    if (sortOrder === 'confidence') return (b.overallConfidence || 0) - (a.overallConfidence || 0);
    return 0;
  });

  return (
    <div className="space-y-8 py-6 max-w-7xl mx-auto px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center space-x-3">
            <HistoryIcon className="w-7 h-7 text-blue-400" />
            <h1 className="text-3xl font-extrabold text-white">Verification History</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Audit log of previously analyzed questions, claim breakdowns, and confidence scores.
          </p>
        </div>

        <span className="text-xs font-mono font-semibold text-slate-300 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 self-start md:self-auto">
          Total Audits: {historyList.length}
        </span>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search query text..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 text-xs font-medium"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Verification Statuses</option>
            <option value="supported">Has Supported Claims</option>
            <option value="hallucinated">Has Potential Hallucinations</option>
            <option value="uncertain">Has Uncertain Claims</option>
          </select>
        </div>

        {/* Sort Order */}
        <div className="flex items-center space-x-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500"
          >
            <option value="newest">Sort by Date (Newest First)</option>
            <option value="oldest">Sort by Date (Oldest First)</option>
            <option value="confidence">Sort by Confidence Score</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading verification history archive...</div>
      ) : filteredList.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <HistoryIcon className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No Verification History Records Found</h3>
          <p className="text-xs text-slate-500">Try clearing search filters or run a new AI response verification.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/70 text-slate-400 text-xs uppercase font-semibold tracking-wider">
                  <th className="py-4 px-5">Question / Query</th>
                  <th className="py-4 px-5">Date</th>
                  <th className="py-4 px-5 text-center">Total Claims</th>
                  <th className="py-4 px-5 text-center">Verified</th>
                  <th className="py-4 px-5 text-center">Hallucinated</th>
                  <th className="py-4 px-5 text-center">Uncertain</th>
                  <th className="py-4 px-5">Confidence Score</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm text-slate-200">
                {filteredList.map((item) => {
                  const claims = item.claims || [];
                  const supported = claims.filter(c => (c.status || '').toLowerCase() === 'supported').length;
                  const hallucinated = claims.filter(c => (c.status || '').toLowerCase() === 'contradicted').length;
                  const uncertain = claims.filter(c => (c.status || '').toLowerCase() === 'uncertain').length;
                  const score = Math.round((item.overallConfidence <= 1 ? item.overallConfidence * 100 : item.overallConfidence) || 0);

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="py-4 px-5 font-semibold max-w-xs sm:max-w-sm">
                        <p className="line-clamp-2 text-slate-100">{item.question || item.generatedResponse}</p>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-400">
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{new Date(item.createdAt || Date.now()).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-center font-mono font-bold text-slate-300">
                        {claims.length}
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{supported}</span>
                        </span>
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/15 text-red-400">
                          <XCircle className="w-3 h-3" />
                          <span>{hallucinated}</span>
                        </span>
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400">
                          <AlertTriangle className="w-3 h-3" />
                          <span>{uncertain}</span>
                        </span>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full ${score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                              style={{ width: `${score}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-mono font-bold text-slate-200">{score}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => setSelectedDetail(item)}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Details */}
      {selectedDetail && (
        <DetailModal
          item={selectedDetail}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </div>
  );
}
