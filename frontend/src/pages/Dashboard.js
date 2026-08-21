import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [spaces, setSpaces] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    // Initialize WebSocket
    const newSocket = io('http://localhost:3001', {
      auth: { token }
    });
    setSocket(newSocket);

    newSocket.on('occupancy:updated', (data) => {
      setSpaces(prev => prev.map(space => 
        space.id === data.space_id 
          ? { ...space, current_occupants: data.current_occupants, occupancy_percentage: data.occupancy_percentage, status: data.status }
          : space
      ));
    });

    return () => newSocket.disconnect();
  }, [token]);

  useEffect(() => {
    fetchSpaces();
    fetchAnalytics();
  }, []);

  const fetchSpaces = async () => {
    try {
      const response = await axios.get('/api/spaces', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSpaces(response.data.spaces);
    } catch (error) {
      console.error('Error fetching spaces:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard/summary', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(response.data.summary);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const COLORS = ['#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const pieData = [
    { name: 'Occupied', value: analytics?.total_occupancy || 0 },
    { name: 'Available', value: (analytics?.total_spaces || 0) - (analytics?.total_occupancy || 0) }
  ];

  return (
    <div className="dashboard">
      <h1>Library Space Management Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Spaces</h3>
          <p className="stat-value">{analytics?.total_spaces}</p>
        </div>
        <div className="stat-card">
          <h3>Current Occupancy</h3>
          <p className="stat-value">{analytics?.overall_occupancy_percentage}%</p>
        </div>
        <div className="stat-card">
          <h3>Available Spaces</h3>
          <p className="stat-value">{analytics?.available_spaces}</p>
        </div>
        <div className="stat-card">
          <h3>Check-ins Today</h3>
          <p className="stat-value">{analytics?.total_checkins_today}</p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Occupancy Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="spaces-section">
        <h2>All Spaces</h2>
        <div className="spaces-grid">
          {spaces.map(space => (
            <div key={space.id} className={`space-card status-${space.status.toLowerCase().replace(' ', '-')}`}>
              <h3>{space.name}</h3>
              <p className="location">{space.location}</p>
              <div className="occupancy-info">
                <p>Occupancy: {space.current_occupants}/{space.capacity}</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${space.occupancy_percentage}%` }}></div>
                </div>
                <p className="percentage">{space.occupancy_percentage}%</p>
              </div>
              <p className="status-badge">{space.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;