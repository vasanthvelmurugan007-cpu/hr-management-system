import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const AdminDashboard = ({ token, logout }) => {
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [aiData, setAiData] = useState(null);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'employee', name: '' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchUsers();
        fetchLogs();
        fetchAiInsights();
    }, [token]);

    const fetchUsers = async () => {
        const res = await fetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setUsers(await res.json());
    };

    const fetchLogs = async () => {
        const res = await fetch('/api/admin/audit-logs', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setLogs(await res.json());
    };

    const fetchAiInsights = async () => {
        const res = await fetch('/api/admin/ai-insights', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setAiData(await res.json());
    };

    const deleteUser = async (id) => {
        const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) {
            setMessage('User deleted successfully');
            fetchUsers();
        }
    };

    const createUser = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(newUser),
        });
        if (res.ok) {
            setMessage('User created successfully');
            setNewUser({ username: '', password: '', role: 'employee', name: '' });
            fetchUsers();
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h2>Admin Command Center</h2>
                    <span className="badge admin">Super User</span>
                </div>
                <button className="logout-btn small" onClick={logout}>Logout</button>
            </header>

            {message && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="success-msg"
                >
                    {message}
                </motion.div>
            )}

            {/* AI AI Insights Section */}
            {aiData && (
                <div className="ai-section" style={{ marginBottom: '2rem' }}>
                    <h3 className="section-title">🔮 Artificial Intelligence Insights</h3>
                    <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                        <motion.div whileHover={{ scale: 1.02 }} className="dashboard-card ai-card">
                            <h4>Project Health Prediction</h4>
                            <div className="radial-progress" style={{ '--value': aiData.projectHealth }}>
                                {aiData.projectHealth}%
                            </div>
                            <p style={{ marginTop: '1rem', color: '#94a3b8' }}>Risk Level: <span style={{ color: '#34d399' }}>{aiData.riskLevel}</span></p>
                        </motion.div>

                        <div className="dashboard-card" style={{ height: '300px' }}>
                            <h4>Productivity Trend (AI Forecast)</h4>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={aiData.productivityTrend}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" stroke="#64748b" />
                                    <YAxis stroke="#64748b" />
                                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
                                    <Area type="monotone" dataKey="score" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorScore)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            <div className="dashboard-grid">
                <div className="dashboard-card">
                    <h3>Manage Users</h3>
                    <form className="admin-form" onSubmit={createUser}>
                        <input placeholder="Name" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} required />
                        <input placeholder="Username" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required />
                        <input placeholder="Password" type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
                        <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                            <option value="employee">Employee</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                        </select>
                        <button type="submit">Add User</button>
                    </form>

                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Gen</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.name}</td>
                                    <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                                    <td>Level {u.level || 1}</td>
                                    <td>
                                        {u.username !== 'admin' && (
                                            <button className="action-btn delete" onClick={() => deleteUser(u.id)}>Delete</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="dashboard-card">
                    <h3>System Audit Logs</h3>
                    <ul className="log-list">
                        {logs.map(log => (
                            <li key={log.id} className="log-item">
                                <span className="log-time">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="log-action">{log.action}</span>
                                    <span className="log-details">{log.details}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
