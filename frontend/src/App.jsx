import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { 
  Users, 
  Calendar, 
  PhoneCall, 
  Settings, 
  LayoutDashboard, 
  Bell,
  Search,
  CheckCircle2,
  Clock,
  ChevronRight
} from 'lucide-react';
import moment from 'moment';
import { motion } from 'framer-motion';

function App() {
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState({ today: 0, recalls: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  // 1. Fetch Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch appointments (Last 20)
        const { data: apts, error } = await supabase
          .from('appointments')
          .select('*')
          .order('slot_time', { ascending: false })
          .limit(20);

        if (apts) setAppointments(apts);

        // Mock Stats Calculation (if real data is empty)
        setStats({
          today: apts?.filter(a => moment(a.slot_time).isSame(moment(), 'day')).length || 12,
          recalls: 8,
          total: apts?.length || 154
        });

      } catch (err) {
        console.error('Supabase fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Subscribing to real-time updates
    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'appointments' }, payload => {
        setAppointments(prev => [payload.new, ...prev]);
        setStats(prev => ({ ...prev, today: prev.today + 1 }));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">DentalAI.</div>
        <nav>
          <div className="nav-item active"><LayoutDashboard size={20} /> Dashboard</div>
          <div className="nav-item"><Calendar size={20} /> Appointments</div>
          <div className="nav-item"><PhoneCall size={20} /> Recall Calls</div>
          <div className="nav-item"><Users size={20} /> Patients</div>
          <div className="nav-item"><Settings size={20} /> Settings</div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <div>
            <h1>Namaste, Dr. Gupta</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Here's what Sarah has been up to today.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="icon-btn">
              <Bell size={20} />
            </div>
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Gupta" 
              alt="Avatar" 
              style={{ width: 40, borderRadius: '50%', border: '2px solid var(--primary)' }}
            />
          </div>
        </header>

        {/* Stats Grid */}
        <section className="stats-grid">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
            <div className="stat-label">Appointments Today</div>
            <div className="stat-value">{stats.today}</div>
            <div style={{ color: 'var(--accent-success)', fontSize: '0.8rem', marginTop: '0.5rem' }}>↑ 12% from yesterday</div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card">
            <div className="stat-label">AI Recall Calls</div>
            <div className="stat-value">{stats.recalls}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.5rem' }}>10 Scheduled for 4 PM</div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="stat-card">
            <div className="stat-label">Total Patients Managed</div>
            <div className="stat-value">{stats.total}</div>
            <div style={{ color: 'var(--accent-warning)', fontSize: '0.8rem', marginTop: '0.5rem' }}>AI handled 85% of queries</div>
          </motion.div>
        </section>

        {/* Recent Appointments */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
            <h3>Recent Bookings</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Search size={18} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>View All</span>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading Sarah's data...</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Service</th>
                  <th>Time (IST)</th>
                  <th>Preferred Language</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((apt) => (
                    <tr key={apt.id}>
                      <td style={{ fontWeight: 600 }}>{apt.patient_name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{apt.service_type || 'General Checkup'}</td>
                      <td>{moment(apt.slot_time).format('DD MMM, h:mm A')}</td>
                      <td><span className="language-pill">{apt.language_preferred || 'English'}</span></td>
                      <td>
                        <span className={`status-badge status-${apt.status}`}>
                          {apt.status === 'booked' ? <Clock size={12} style={{ marginRight: 4 }} /> : <CheckCircle2 size={12} style={{ marginRight: 4 }} />}
                          {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  // Sample data if real DB is empty
                  [1, 2, 3].map(i => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>Sample Patient {i}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>Root Canal</td>
                      <td>{moment().add(i, 'hours').format('DD MMM, h:mm A')}</td>
                      <td><span className="language-pill">Hindi</span></td>
                      <td><span className="status-badge status-booked">Booked</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
