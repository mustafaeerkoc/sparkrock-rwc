import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from 'recharts';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

function App() {
  const [overview, setOverview] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchData = async () => {
    try {
      setLoading(true);
      const [overviewRes, metricsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/analytics/overview`),
        axios.get(`${API_BASE_URL}/api/analytics/metrics`)
      ]);
      
      setOverview(overviewRes.data);
      setMetrics(metricsRes.data);
      setLastUpdate(new Date());
      setError(null);
    } catch (err) {
      setError('Failed to fetch analytics data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const runStressTest = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/stress-test`, { duration: 15000 });
      alert('CPU stress test completed! Check your monitoring dashboard.');
    } catch (err) {
      alert('Stress test failed: ' + err.message);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading && !overview) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading analytics dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="app">
        <div className="error">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchData}>Retry</button>
        </div>
      </div>
    );
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="app">
      <header className="app-header">
        <h1>📊 Analytics Dashboard</h1>
        <div className="header-actions">
          <button onClick={fetchData} className="refresh-btn" disabled={loading}>
            {loading ? '🔄' : '↻'} Refresh
          </button>
          <button onClick={runStressTest} className="stress-btn">
            🔥 CPU Stress Test
          </button>
          <span className="last-update">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          {error} - Showing cached data
        </div>
      )}

      <main className="dashboard">
        {overview && (
          <section className="overview-cards">
            <div className="card">
              <h3>Total Users</h3>
              <div className="metric-value">{overview.totalUsers.toLocaleString()}</div>
              <div className="metric-change">↗ +5.2% from last month</div>
            </div>
            <div className="card">
              <h3>Active Users</h3>
              <div className="metric-value">{overview.activeUsers.toLocaleString()}</div>
              <div className="metric-change">↗ +3.8% from last month</div>
            </div>
            <div className="card">
              <h3>Revenue</h3>
              <div className="metric-value">${overview.revenue.toLocaleString()}</div>
              <div className="metric-change">↗ +12.1% from last month</div>
            </div>
            <div className="card">
              <h3>Conversion Rate</h3>
              <div className="metric-value">{overview.conversionRate}%</div>
              <div className="metric-change">↘ -0.3% from last month</div>
            </div>
          </section>
        )}

        {metrics && (
          <>
            <section className="charts-grid">
              <div className="chart-container">
                <h3>Page Views (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={metrics.pageViews}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="views" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      dot={{ fill: '#8884d8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3>User Growth (2023)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={metrics.userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="users" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-container">
                <h3>Device Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={Object.entries(metrics.deviceBreakdown).map(([name, value]) => ({
                        name: name.charAt(0).toUpperCase() + name.slice(1),
                        value
                      }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {Object.entries(metrics.deviceBreakdown).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>Analytics Dashboard v1.0.0 | Environment: {process.env.NODE_ENV || 'development'}</p>
      </footer>
    </div>
  );
}

export default App;
