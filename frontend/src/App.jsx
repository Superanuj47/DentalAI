import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { 
  Users, Calendar, PhoneCall, Settings, LayoutDashboard, Bell, Search,
  CheckCircle2, Clock, Activity, TrendingUp, DollarSign, PlayCircle,
  FileText, BarChart3, Mic
} from 'lucide-react';
import moment from 'moment';
import { motion, AnimatePresence } from 'framer-motion';

// --- MOCK DATA FOR NEW FEATURES ---
const MOCK_SUMMARIES = [
  "Patient requested an early morning slot for a routine checkup.",
  "Patient experiencing severe toothache, scheduled urgent root canal.",
  "Follow-up call confirmed. Patient asked about insurance coverage.",
  "Patient rescheduled from Monday to Thursday afternoon."
];

const MOCK_SENTIMENTS = [
  { label: 'Positive', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  { label: 'Neutral', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  { label: 'Urgent/Pain', color: 'bg-rose-100 text-rose-700 border-rose-200' }
];

function App() {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ today: 0, efficiency: 85, revenue: 12500 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [isAiActive, setIsAiActive] = useState(true); // Toggle for demo

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: apts } = await supabase
          .from('appointments')
          .select('*')
          .order('slot_time', { ascending: false })
          .limit(10);
        
        // Enrich data with mock sentiment/summary for demo purposes
        const enrichedApts = (apts || []).map((apt, i) => ({
          ...apt,
          sentiment: MOCK_SENTIMENTS[i % 3],
          aiSummary: MOCK_SUMMARIES[i % 4]
        }));
        setAppointments(enrichedApts.length ? enrichedApts : generateMockData());
      } catch (err) {
        console.error(err);
        setAppointments(generateMockData());
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const generateMockData = () => {
    return Array.from({ length: 5 }).map((_, i) => ({
      id: i,
      patient_name: `Patient ${i + 1}`,
      service_type: ['Checkup', 'Root Canal', 'Cleaning'][i % 3],
      slot_time: moment().add(i, 'hours').toISOString(),
      status: i % 2 === 0 ? 'booked' : 'confirmed',
      sentiment: MOCK_SENTIMENTS[i % 3],
      aiSummary: MOCK_SUMMARIES[i % 4]
    }));
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Appointments', icon: Calendar },
    { name: 'Recall Calls', icon: PhoneCall },
    { name: 'Patients', icon: Users },
    { name: 'Call Logs', icon: FileText },
    { name: 'Analytics', icon: BarChart3 },
    { name: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Mic className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">DentalAI.</span>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === item.name 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={18} className={activeTab === item.name ? 'text-indigo-600' : 'text-slate-400'} />
              {item.name}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Gupta" alt="User" className="w-9 h-9 rounded-full border border-slate-200 bg-slate-100" />
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">Dr. Gupta</p>
              <p className="text-xs text-slate-500">Clinic Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Overview</h1>
            <p className="text-sm text-slate-500">Here's what Sarah is managing today.</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 flex gap-8">
          
          <div className="flex-1 max-w-6xl space-y-8">
            {/* STATS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Stat 1: Live Appointments & Sparkline */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Live Appointments</p>
                    <h3 className="text-3xl font-bold text-slate-900 mt-1">42</h3>
                  </div>
                  <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><Calendar size={20} /></div>
                </div>
                {/* SVG Sparkline */}
                <div className="h-12 w-full mt-4">
                  <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
                    <motion.path 
                      d="M0,25 Q10,20 20,25 T40,15 T60,20 T80,5 T100,10" 
                      fill="none" 
                      stroke="#4f46e5" 
                      strokeWidth="2.5" 
                      strokeLinecap="round"
                      className="sparkline-path"
                    />
                    <path d="M0,25 Q10,20 20,25 T40,15 T60,20 T80,5 T100,10 L100,30 L0,30 Z" fill="url(#gradient)" opacity="0.1" />
                    <defs>
                      <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </motion.div>

              {/* Stat 2: AI Efficiency */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm group">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">AI Autonomy Rate</p>
                    <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.efficiency}%</h3>
                  </div>
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><Activity size={20} /></div>
                </div>
                <div className="mt-6 flex items-center text-sm text-emerald-600 font-medium">
                  <TrendingUp size={16} className="mr-1" /> +5% from last week
                </div>
                <p className="text-xs text-slate-400 mt-1">Calls handled without human intervention</p>
              </motion.div>

              {/* Stat 3: Revenue Recovered */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm group">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Revenue Recovered</p>
                    <h3 className="text-3xl font-bold text-slate-900 mt-1">₹{stats.revenue.toLocaleString()}</h3>
                  </div>
                  <div className="p-2 bg-amber-50 rounded-lg text-amber-600"><DollarSign size={20} /></div>
                </div>
                <div className="mt-6 flex items-center text-sm text-slate-500">
                  Via outbound AI recall calls
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ duration: 1 }} className="bg-amber-500 h-full"></motion.div>
                </div>
              </motion.div>

            </div>

            {/* RECENT BOOKINGS TABLE */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-900">Recent AI Bookings</h3>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" placeholder="Search logs..." className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-64 bg-white" />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-xs font-semibold">
                    <tr>
                      <th className="px-6 py-4">Patient</th>
                      <th className="px-6 py-4">Sentiment</th>
                      <th className="px-6 py-4 w-96">AI Summary</th>
                      <th className="px-6 py-4 text-center">Recording</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.map((apt) => (
                      <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">{apt.patient_name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{moment(apt.slot_time).format('MMM DD, h:mm A')}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${apt.sentiment.color}`}>
                            {apt.sentiment.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 max-w-md">
                          <p className="text-slate-600 truncate" title={apt.aiSummary}>{apt.aiSummary}</p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button className="text-slate-400 hover:text-indigo-600 transition-colors p-1.5 rounded-full hover:bg-indigo-50">
                            <PlayCircle size={22} />
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${apt.status === 'booked' ? 'text-indigo-600' : 'text-emerald-600'}`}>
                            {apt.status === 'booked' ? <Clock size={14} /> : <CheckCircle2 size={14} />}
                            {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* LIVE AI ACTIVITY PANEL */}
          <AnimatePresence>
            {isAiActive && (
              <motion.div 
                initial={{ x: 300, opacity: 0 }} 
                animate={{ x: 0, opacity: 1 }}
                className="w-80 shrink-0 flex flex-col gap-4"
              >
                <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                  {/* Background Accents */}
                  <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10"></div>
                  <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-indigo-800 opacity-20"></div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="relative">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=b6e3f4" alt="Sarah" className="w-14 h-14 rounded-full border-2 border-indigo-300 bg-white" />
                        <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-400 border-2 border-indigo-600 rounded-full pulse-ring"></span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">Sarah AI</h3>
                        <p className="text-indigo-200 text-sm flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span> On active call
                        </p>
                      </div>
                    </div>

                    <div className="bg-indigo-700/50 rounded-xl p-4 backdrop-blur-sm border border-indigo-500/30">
                      <p className="text-xs text-indigo-300 font-medium mb-2 uppercase tracking-wider">Live Transcript</p>
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <div className="w-6 h-6 rounded-full bg-white/10 shrink-0 flex items-center justify-center text-xs">P</div>
                          <p className="text-sm text-indigo-50">Can I get an appointment for tomorrow evening?</p>
                        </div>
                        <div className="flex gap-2">
                          <div className="w-6 h-6 rounded-full bg-white text-indigo-600 shrink-0 flex items-center justify-center text-xs font-bold">S</div>
                          <div className="text-sm text-white">
                            Let me check the doctor's calendar for you...
                            <span className="inline-flex gap-1 ml-2">
                              <span className="w-1 h-1 bg-white rounded-full typing-dot"></span>
                              <span className="w-1 h-1 bg-white rounded-full typing-dot"></span>
                              <span className="w-1 h-1 bg-white rounded-full typing-dot"></span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-between items-center border-t border-indigo-500/30 pt-4">
                      <div className="text-xs text-indigo-200">
                        <span className="font-semibold text-white">Caller:</span> +91 98*** ***45
                      </div>
                      <button className="text-xs bg-white text-indigo-600 px-3 py-1.5 rounded-full font-semibold hover:bg-indigo-50 transition-colors">
                        Intervene
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h4 className="font-semibold text-slate-900 mb-3 text-sm flex items-center gap-2">
                    <Activity size={16} className="text-indigo-600"/> System Status
                  </h4>
                  <ul className="space-y-3 text-sm">
                    <li className="flex justify-between items-center">
                      <span className="text-slate-500">Vapi Engine</span>
                      <span className="text-emerald-600 font-medium flex items-center gap-1.5"><CheckCircle2 size={14}/> Operational</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span className="text-slate-500">Cal.com Sync</span>
                      <span className="text-emerald-600 font-medium flex items-center gap-1.5"><CheckCircle2 size={14}/> Synced</span>
                    </li>
                    <li className="flex justify-between items-center">
                      <span className="text-slate-500">Current Latency</span>
                      <span className="text-slate-900 font-medium">85ms</span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>
    </div>
  );
}

export default App;
