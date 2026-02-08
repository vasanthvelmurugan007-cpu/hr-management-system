import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ManagerDashboard = ({ token, logout }) => {
    const [team, setTeam] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [teamStats, setTeamStats] = useState([]);
    const [newTask, setNewTask] = useState({ title: '', assignedTo: '', xpReward: 50, priority: 'Medium' });

    useEffect(() => {
        fetchTeam();
        fetchTasks();
        fetchLeaves();
        fetchStats();
    }, [token]);

    const fetchTeam = async () => {
        const res = await fetch('/api/manager/team', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setTeam(await res.json());
    };

    const fetchTasks = async () => {
        const res = await fetch('/api/manager/tasks', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setTasks(await res.json());
    };

    const fetchLeaves = async () => {
        const res = await fetch('/api/manager/leaves', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setLeaves(await res.json());
    };

    const fetchStats = async () => {
        const res = await fetch('/api/manager/team-stats', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setTeamStats(await res.json());
    };

    const assignTask = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/manager/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(newTask),
        });
        if (res.ok) {
            setNewTask({ title: '', assignedTo: '', xpReward: 50, priority: 'Medium' });
            fetchTasks();
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h2>Manager Dashboard</h2>
                <button className="logout-btn small" onClick={logout}>Logout</button>
            </header>

            <div className="dashboard-grid">
                <div className="dashboard-card chart-card">
                    <h3>Productivity Overview</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={teamStats}>
                                <XAxis dataKey="name" stroke="#64748b" />
                                <YAxis stroke="#64748b" />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none' }} />
                                <Bar dataKey="completed" fill="#10b981" />
                                <Bar dataKey="pending" fill="#f59e0b" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="dashboard-card">
                    <h3>Assign Mission</h3>
                    <form className="manager-form" onSubmit={assignTask}>
                        <input placeholder="Task Title" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} required />
                        <select value={newTask.assignedTo} onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })} required>
                            <option value="">Select Recruit</option>
                            {team.map(e => <option key={e.id} value={e.id}>{e.name} (Lvl {e.level || 1})</option>)}
                        </select>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                            </select>
                            <input type="number" placeholder="XP Reward" value={newTask.xpReward} onChange={e => setNewTask({ ...newTask, xpReward: parseInt(e.target.value) })} min="10" max="500" />
                        </div>
                        <button type="submit">Deploy Task</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
