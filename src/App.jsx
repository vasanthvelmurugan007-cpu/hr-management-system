import React, { useState } from 'react';
import './index.css';
import AdminDashboard from './components/AdminDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';

function App() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const login = async (e) => {
        e.preventDefault();
        if (!username || !password) return setError('Please fill in all fields');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            if (!response.ok) {
                throw new Error('Invalid credentials');
            }

            const data = await response.json();
            setUser({ token: data.token, role: data.role, username: data.username });
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    };

    const logout = () => {
        setUser(null);
        setUsername('');
        setPassword('');
    };

    if (!user) {
        return (
            <div className="container" style={{ minHeight: '100vh', justifyContent: 'center' }}>
                <div className="card">
                    <h1>Welcome Back</h1>
                    <form onSubmit={login}>
                        <div className="form-group">
                            <label htmlFor="username">Username</label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="admin, manager, or employee"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="password"
                            />
                        </div>
                        {error && <div className="error-msg">{error}</div>}
                        <button type="submit">Sign In</button>
                    </form>
                    <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
                        <p>Admin: admin / password</p>
                        <p>Manager: manager / password</p>
                        <p>Employee: employee / password</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {user.role === 'admin' && <AdminDashboard token={user.token} logout={logout} />}
            {user.role === 'manager' && <ManagerDashboard token={user.token} logout={logout} />}
            {user.role === 'employee' && <EmployeeDashboard token={user.token} logout={logout} />}
        </div>
    );
}

export default App;
