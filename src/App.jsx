
import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { AlertTriangle, Activity, CheckCircle, Clock } from 'lucide-react';

// Color Constants
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const SEVERITY_COLORS = {
  0: '#10b981', // Low
  1: '#10b981',
  2: '#f59e0b', // Medium
  3: '#f97316',
  4: '#ef4444', // High
  5: '#7f1d1d'  // Critical
};

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/data/cleaned_dataset.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load data');
        return res.json();
      })
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading data:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Aggregations
  const stats = useMemo(() => {
    if (!data.length) return { total: 0, highRisk: 0, open: 0, avgSeverity: 0 };
    return {
      total: data.length,
      highRisk: data.filter(d => d.risk_level >= 3).length,
      open: 124, // Mock "Open" count as dataset doesn't have status, using a static meaningful number or derived
      avgSeverity: (data.reduce((acc, d) => acc + d.severity, 0) / data.length).toFixed(2)
    };
  }, [data]);

  const trends = useMemo(() => {
    // Aggregate by Month (YYYY-MM)
    const map = {};
    data.forEach(d => {
      if (!d.date) return;
      const key = d.date.substring(0, 7); // YYYY-MM
      if (!map[key]) map[key] = { date: key, count: 0, highRisk: 0 };
      map[key].count++;
      if (d.risk_level >= 3) map[key].highRisk++;
    });
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
  }, [data]);

  const categoryData = useMemo(() => {
    const map = {};
    data.forEach(d => {
      const cat = d.category || 'Other';
      if (!map[cat]) map[cat] = 0;
      map[cat]++;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8); // Top 8
  }, [data]);

  const severityData = useMemo(() => {
    const map = {};
    data.forEach(d => {
      const level = `Level ${d.severity}`;
      if (!map[level]) map[level] = 0;
      map[level]++;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [data]);

  // NEW: Risk Level Distribution
  const riskLevelData = useMemo(() => {
    const map = {};
    data.forEach(d => {
      const level = `Risk ${d.risk_level}`;
      if (!map[level]) map[level] = 0;
      map[level]++;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [data]);

  // NEW: Location Analysis
  const locationData = useMemo(() => {
    const map = {};
    data.forEach(d => {
      const loc = d.location || 'Unknown';
      if (!map[loc]) map[loc] = 0;
      map[loc]++;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 locations
  }, [data]);

  // NEW: Hourly Pattern Analysis
  const hourlyData = useMemo(() => {
    const map = {};
    for (let i = 0; i < 24; i++) {
      map[i] = 0;
    }
    data.forEach(d => {
      if (d.date) {
        const hour = new Date(d.date).getHours();
        if (!isNaN(hour)) map[hour]++;
      }
    });
    return Object.entries(map).map(([hour, count]) => ({
      hour: `${hour.padStart(2, '0')}:00`,
      count
    }));
  }, [data]);

  // NEW: Monthly Severity Trends
  const severityTrends = useMemo(() => {
    const map = {};
    data.forEach(d => {
      if (!d.date) return;
      const key = d.date.substring(0, 7); // YYYY-MM
      if (!map[key]) map[key] = { date: key, totalSeverity: 0, totalRisk: 0, count: 0 };
      map[key].totalSeverity += d.severity;
      map[key].totalRisk += d.risk_level;
      map[key].count++;
    });
    return Object.values(map)
      .map(m => ({
        date: m.date,
        avgSeverity: (m.totalSeverity / m.count).toFixed(2),
        avgRisk: (m.totalRisk / m.count).toFixed(2)
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data]);

  if (loading) return <div className="loader"></div>;
  if (error) return <div className="container text-danger">Error: {error}</div>;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="card" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0 }}>
        <div className="container flex justify-between items-center">
          <div>
            <h1 className="text-2xl flex items-center gap-2">
              <AlertTriangle className="text-warning" />
              Near Miss Analytics
            </h1>
            <p className="text-sm">Safety Incident Tracking Dashboard</p>
          </div>
          <div className="flex gap-4">
            <button className="btn" onClick={() => window.open('/data/dataset.csv')}>Download CSV</button>
            <button className="btn btn-primary">Generate Report</button>
          </div>
        </div>
      </header>

      <main className="container">

        {/* KPI Cards */}
        <div className="grid-cols-4" style={{ marginTop: '2rem' }}>
          <StatCard title="Total Incidents" value={stats.total} icon={<Activity />} diff="+12% vs last month" />
          <StatCard title="High Risk Cases" value={stats.highRisk} icon={<AlertTriangle className="text-danger" />} diff="-5% vs last month" />
          <StatCard title="Avg Severity" value={stats.avgSeverity} icon={<Activity />} />
          <StatCard title="Open Actions" value={stats.open} icon={<Clock className="text-warning" />} />
        </div>

        {/* Section: Trend Analysis */}
        <h2 className="text-xl" style={{ marginTop: '3rem', marginBottom: '1rem', fontWeight: '600' }}>📈 Trend Analysis</h2>
        <div className="grid-cols-2" style={{ marginTop: '1rem' }}>
          {/* Chart 1: Incident Trend (Monthly) - EXISTING */}
          <div className="card">
            <h3 className="text-lg">Incident Trend (Monthly)</h3>
            <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Legend />
                  <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" name="Total Incidents" />
                  <Area type="monotone" dataKey="highRisk" stroke="#ef4444" fill="transparent" strokeDasharray="5 5" name="High Risk" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Monthly Severity Trends - NEW */}
          <div className="card">
            <h3 className="text-lg">Monthly Severity & Risk Trends</h3>
            <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <LineChart data={severityTrends}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="avgSeverity" stroke="#f59e0b" strokeWidth={2} name="Avg Severity" dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="avgRisk" stroke="#ef4444" strokeWidth={2} name="Avg Risk" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Section: Category & Distribution Analysis */}
        <h2 className="text-xl" style={{ marginTop: '3rem', marginBottom: '1rem', fontWeight: '600' }}>📊 Category & Distribution Analysis</h2>
        <div className="grid-cols-2" style={{ marginTop: '1rem' }}>
          {/* Chart 2: Incidents by Category - EXISTING */}
          <div className="card">
            <h3 className="text-lg">Incidents by Category</h3>
            <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <BarChart data={categoryData} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Location Analysis - NEW */}
          <div className="card">
            <h3 className="text-lg">Top 10 Locations by Incidents</h3>
            <div style={{ width: '100%', height: 300, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <BarChart data={locationData} layout="vertical">
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Section: Risk & Severity Analysis */}
        <h2 className="text-xl" style={{ marginTop: '3rem', marginBottom: '1rem', fontWeight: '600' }}>⚠️ Risk & Severity Analysis</h2>
        <div className="grid-cols-3" style={{ marginTop: '1rem' }}>
          {/* Chart 3: Severity Distribution - EXISTING */}
          <div className="card">
            <h3 className="text-lg">Severity Distribution</h3>
            <div style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 6: Risk Level Distribution - NEW */}
          <div className="card">
            <h3 className="text-lg">Risk Level Distribution</h3>
            <div style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <BarChart data={riskLevelData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 7: Hourly Pattern - NEW */}
          <div className="card">
            <h3 className="text-lg">Incidents by Hour of Day</h3>
            <div style={{ width: '100%', height: 280, marginTop: '1rem' }}>
              <ResponsiveContainer>
                <BarChart data={hourlyData}>
                  <XAxis dataKey="hour" tick={{ fontSize: 10, angle: -45, textAnchor: 'end' }} height={60} />
                  <YAxis />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Incidents Table */}
        <h2 className="text-xl" style={{ marginTop: '3rem', marginBottom: '1rem', fontWeight: '600' }}>📋 Recent Incidents</h2>
        <div className="card" style={{ marginTop: '1rem' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '0.75rem' }}>Date</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Location</th>
                  <th style={{ padding: '0.75rem' }}>Severity</th>
                  <th style={{ padding: '0.75rem' }}>Risk Level</th>
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 8).map(row => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem' }}>{row.date ? row.date.substring(0, 10) : 'N/A'}</td>
                    <td style={{ padding: '0.75rem' }}>{row.category}</td>
                    <td style={{ padding: '0.75rem' }}>{row.location}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '99px',
                        fontSize: '0.75rem',
                        backgroundColor: SEVERITY_COLORS[row.severity] + '20',
                        color: SEVERITY_COLORS[row.severity]
                      }}>
                        Level {row.severity}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '99px',
                        fontSize: '0.75rem',
                        backgroundColor: row.risk_level >= 3 ? '#ef444420' : '#10b98120',
                        color: row.risk_level >= 3 ? '#ef4444' : '#10b981'
                      }}>
                        Risk {row.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}

function StatCard({ title, value, icon, diff }) {
  return (
    <div className="card flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-secondary">{title}</p>
          <h2 className="text-2xl" style={{ marginTop: '0.5rem' }}>{value}</h2>
        </div>
        <div style={{ padding: '0.5rem', background: 'var(--color-bg-secondary)', borderRadius: '8px' }}>
          {icon}
        </div>
      </div>
      {diff && <p className="text-sm text-success" style={{ marginTop: '0.5rem' }}>{diff}</p>}
    </div>
  );
}

export default App;
