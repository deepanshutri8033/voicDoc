import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  TrendingUp, Activity, Users, AlertCircle, 
  ArrowLeft, Download, Filter, Calendar 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI, supervisorAPI } from '../../utils/api';

export default function TeamReports() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#0D6B4B', '#88dfb6', '#FF8042', '#FFBB28'];

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [villageStats, workers] = await Promise.all([
        dashboardAPI.getVillageStats(),
        supervisorAPI.getWorkers()
      ]);
      setData({ villageStats, workers });
    } catch (err) {
      console.error('Failed to fetch report data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  const { villageStats, workers } = data;
  const performanceData = workers.map(w => ({
    name: w.name.split(' ')[0],
    visits: w.stats?.totalVisits || 0,
    alerts: w.stats?.highRiskCount || 0
  }));

  const illnessDistribution = villageStats.conditionDistribution || [];

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-24">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-primary-600" />
            <h1 className="text-lg font-bold text-gray-900">Team Analytics</h1>
          </div>
          <button className="p-2 bg-gray-50 rounded-xl">
            <Download className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="px-5 py-6 space-y-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-3.5 h-3.5 text-primary-600" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Team Efficacy</span>
            </div>
            <p className="text-2xl font-black text-gray-900">86%</p>
            <p className="text-[10px] text-green-600 font-bold mt-1">↑ 4% this month</p>
          </div>
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Workers</span>
            </div>
            <p className="text-2xl font-black text-gray-900">{workers.length}</p>
            <p className="text-[10px] text-gray-400 font-bold mt-1">100% attendance</p>
          </div>
        </div>

        {/* Visit Trends Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Monthly Visit Trend</h3>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip cursor={{ fill: '#f8faf9' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="visits" stackId="a" fill="#0D6B4B" radius={[6, 6, 6, 6]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alert Distribution Line */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Illness Frequency</h3>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={illnessDistribution.length > 0 ? illnessDistribution : [{ name: 'Stable', count: 10 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {illnessDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 mt-4 justify-center">
            {illnessDistribution.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-[10px] font-bold text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ranking List */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Top Performers</h3>
          <div className="space-y-3">
            {workers.sort((a, b) => (b.stats?.totalVisits || 0) - (a.stats?.totalVisits || 0)).slice(0, 3).map((w, i) => (
              <div key={w._id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center font-black text-primary-600 text-lg">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-gray-900">{w.name}</h4>
                  <p className="text-[10px] text-gray-400">{w.village} PHC</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-gray-900">{w.stats?.totalVisits || 0}</p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">Visits</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
