import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const EmployeeDashboard = ({ token, logout }) => {
    const [tasks, setTasks] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [userStats, setUserStats] = useState({ xp: 0, level: 1 });
    const [newLeave, setNewLeave] = useState({ reason: '', dates: '' });

    useEffect(() => {
        fetchTasks();
        fetchLeaves();
        // In a real app, user stats would be fetched from a /me endpoint or stored in context.
        // For now, allow local updates from task completion.
    }, [token]);

    const fetchTasks = async () => {
        const res = await fetch('/api/employee/tasks', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setTasks(await res.json());
    };

    const fetchLeaves = async () => {
        const res = await fetch('/api/employee/leaves', { headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) setLeaves(await res.json());
    };

    const completeTask = async (id) => {
        const res = await fetch(`/api/employee/tasks/${id}/complete`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            setUserStats({ xp: data.newXp, level: data.newLevel });
            fetchTasks();
        }
    };

    const requestLeave = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/employee/leaves', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(newLeave),
        });
        if (res.ok) {
            setNewLeave({ reason: '', dates: '' });
            fetchLeaves();
        }
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="user-profile">
                    <h2>Agent Dashboard</h2>
                    <div className="level-badge">
                        <span className="level-text">Level {userStats.level}</span>
                        <div className="xp-bar-container">
                            <motion.div
                                className="xp-bar-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${(userStats.xp % 1000) / 10}%` }}
                            />
                        </div>
                        <span className="xp-text">{userStats.xp} XP</span>
                    </div>
                </div>
                <button className="logout-btn small" onClick={logout}>Logout</button>
            </header>

            <div className="dashboard-grid">
                <div className="dashboard-card">
                    <h3>Active Missions</h3>
                    <ul className="task-list">
                        {tasks.map(t => (
                            <motion.li
                                key={t.id}
                                className={`task-item ${t.status.toLowerCase()}`}
                                whileHover={{ scale: 1.02 }}
                                layout
                            >
                                <div className="task-info">
                                    <span className="task-title">{t.title}</span>
                                    <span className="task-priority badge">{t.priority}</span>
                                    <span className="xp-reward">+{t.xpReward || 50} XP</span>
                                </div>
                                {t.status === 'Pending' && (
                                    <button className="complete-btn" onClick={() => completeTask(t.id)}>Complete</button>
                                )}
                                {t.status === 'Completed' && <span className="completed-badge">Systems Online</span>}
                            </motion.li>
                        ))}
                        {tasks.length === 0 && <p className="empty-state">No active missions. Stand by.</p>}
                    </ul>
                </div>

                <div className="dashboard-card">
                    <h3>Leave & R&R</h3>
                    <form className="employee-form" onSubmit={requestLeave}>
                        <input placeholder="Reason for downtime" value={newLeave.reason} onChange={e => setNewLeave({ ...newLeave, reason: e.target.value })} required />
                        <input placeholder="Dates (e.g., May 10 - May 12)" value={newLeave.dates} onChange={e => setNewLeave({ ...newLeave, dates: e.target.value })} required />
                        <button type="submit">Submit Request</button>
                    </form>

                    <h3>Status Log</h3>
                    <ul className="leave-status-list">
                        {leaves.map(l => (
                            <li key={l.id} className="status-item">
                                <span className="reason">{l.reason}</span>
                                <span className={`status ${l.status.toLowerCase()}`}>{l.status}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
