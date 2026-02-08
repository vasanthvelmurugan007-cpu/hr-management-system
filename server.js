import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = process.env.JWT_SECRET || 'antigravity-secret-key';

app.use(express.json());
app.use(cors());

/* Mock Database */
let users = [
  { id: 1, username: 'admin', password: 'password', role: 'admin', name: 'Super Admin', xp: 5000, level: 10 },
  { id: 2, username: 'manager', password: 'password', role: 'manager', name: 'Team Lead', xp: 2500, level: 5 },
  { id: 3, username: 'employee', password: 'password', role: 'employee', name: 'John Doe', xp: 500, level: 2 },
  { id: 4, username: 'dev', password: 'password', role: 'employee', name: 'Jane Dev', xp: 800, level: 3 }
];

let tasks = [
  { id: 1, title: 'Fix login bug', assignedTo: 3, status: 'Pending', priority: 'High', xpReward: 100 },
  { id: 2, title: 'Update documentation', assignedTo: 4, status: 'Completed', priority: 'Low', xpReward: 50 },
  { id: 3, title: 'Design new logo', assignedTo: 3, status: 'In Progress', priority: 'Medium', xpReward: 75 }
];

let leaves = [
  { id: 1, userId: 3, reason: 'Sick Leave', status: 'Pending', dates: '2024-05-10 to 2024-05-12' },
  { id: 2, userId: 4, reason: 'Vacation', status: 'Approved', dates: '2024-06-01 to 2024-06-05' }
];

let auditLogs = [
  { id: 1, action: 'AI Alert', details: 'Predicted project delay by 2 days due to sick leaves', timestamp: new Date().toISOString() },
  { id: 2, action: 'User Created', details: 'Added user "dev"', timestamp: new Date().toISOString() },
  { id: 3, action: 'System Update', details: 'v1.0.1 released', timestamp: new Date().toISOString() }
];

/* Middleware */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const authorizeRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access Denied' });
    }
    next();
  };
};

// Start logging actions
const logAction = (action, details) => {
  auditLogs.unshift({ id: Date.now(), action, details, timestamp: new Date().toISOString() });
  if (auditLogs.length > 50) auditLogs.pop();
};


/* API Routes */

// Auth
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role, name: user.name }, SECRET_KEY, { expiresIn: '2h' });
  res.json({ token, role: user.role, name: user.name, xp: user.xp, level: user.level });
});

// -- Admin Routes --
app.get('/api/admin/users', authenticateToken, authorizeRole(['admin']), (req, res) => {
  res.json(users);
});

app.post('/api/admin/users', authenticateToken, authorizeRole(['admin']), (req, res) => {
  const newUser = { id: Date.now(), ...req.body };
  users.push(newUser);
  logAction('User Created', `Admin created user ${newUser.username}`);
  res.status(201).json(newUser);
});

app.delete('/api/admin/users/:id', authenticateToken, authorizeRole(['admin']), (req, res) => {
  const userId = parseInt(req.params.id);
  users = users.filter(u => u.id !== userId);
  logAction('User Deleted', `Admin deleted user ID ${userId}`);
  res.sendStatus(204);
});

app.get('/api/admin/audit-logs', authenticateToken, authorizeRole(['admin']), (req, res) => {
  res.json(auditLogs);
});

// -- Manager Routes --
app.get('/api/manager/team', authenticateToken, authorizeRole(['manager', 'admin']), (req, res) => {
  const team = users.filter(u => u.role === 'employee');
  res.json(team);
});

app.get('/api/manager/tasks', authenticateToken, authorizeRole(['manager', 'admin']), (req, res) => {
  res.json(tasks.map(t => ({
    ...t,
    assigneeName: users.find(u => u.id === t.assignedTo)?.name || 'Unknown'
  })));
});

app.post('/api/manager/tasks', authenticateToken, authorizeRole(['manager']), (req, res) => {
  const newTask = { id: Date.now(), status: 'Pending', ...req.body };
  tasks.push(newTask);
  logAction('Task Assigned', `Manager assigned task "${newTask.title}"`);
  res.status(201).json(newTask);
});

app.get('/api/manager/leaves', authenticateToken, authorizeRole(['manager', 'admin']), (req, res) => {
  const leavesWithNames = leaves.map(l => ({
    ...l,
    employeeName: users.find(u => u.id === l.userId)?.name || 'Unknown'
  }));
  res.json(leavesWithNames);
});

app.post('/api/manager/leaves/:id/approve', authenticateToken, authorizeRole(['manager']), (req, res) => {
  const leaveId = parseInt(req.params.id);
  const leave = leaves.find(l => l.id === leaveId);
  if (leave) {
    leave.status = 'Approved';
    logAction('Leave Approved', `Manager approved leave for user ID ${leave.userId}`);
    res.json(leave);
  } else {
    res.status(404).json({ message: 'Leave request not found' });
  }
});

app.post('/api/manager/leaves/:id/reject', authenticateToken, authorizeRole(['manager']), (req, res) => {
  const leaveId = parseInt(req.params.id);
  const leave = leaves.find(l => l.id === leaveId);
  if (leave) {
    leave.status = 'Rejected';
    logAction('Leave Rejected', `Manager rejected leave for user ID ${leave.userId}`);
    res.json(leave);
  } else {
    res.status(404).json({ message: 'Leave request not found' });
  }
});



// -- AI & Stats Routes --
app.get('/api/admin/ai-insights', authenticateToken, authorizeRole(['admin']), (req, res) => {
  // Mock AI Processing
  const insights = {
    projectHealth: 85,
    riskLevel: 'Low',
    predictedCompletion: '2024-12-10',
    productivityTrend: [
      { name: 'Mon', score: 70 },
      { name: 'Tue', score: 85 },
      { name: 'Wed', score: 65 },
      { name: 'Thu', score: 90 },
      { name: 'Fri', score: 95 }
    ]
  };
  res.json(insights);
});

app.get('/api/manager/team-stats', authenticateToken, authorizeRole(['manager', 'admin']), (req, res) => {
  const stats = [
    { name: 'John Doe', completed: 5, pending: 2 },
    { name: 'Jane Dev', completed: 8, pending: 1 },
    { name: 'Intern', completed: 2, pending: 5 }
  ];
  res.json(stats);
});

// -- Employee Routes --
app.get('/api/employee/tasks', authenticateToken, authorizeRole(['employee']), (req, res) => {
  const myTasks = tasks.filter(t => t.assignedTo === req.user.id);
  res.json(myTasks);
});

app.post('/api/employee/tasks/:id/complete', authenticateToken, authorizeRole(['employee']), (req, res) => {
  const taskId = parseInt(req.params.id);
  const task = tasks.find(t => t.id === taskId && t.assignedTo === req.user.id);
  if (task) {
    if (task.status === 'Completed') return res.status(400).json({ message: 'Task already completed' });

    task.status = 'Completed';
    const user = users.find(u => u.id === req.user.id);
    const xpGained = task.xpReward || 50;
    user.xp += xpGained;
    user.level = Math.floor(user.xp / 1000) + 1;

    logAction('Task Completed', `Employee ${req.user.username} completed task "${task.title}" (+${xpGained} XP)`);
    res.json({ task, newXp: user.xp, newLevel: user.level });
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
});

app.get('/api/employee/leaves', authenticateToken, authorizeRole(['employee']), (req, res) => {
  const myLeaves = leaves.filter(l => l.userId === req.user.id);
  res.json(myLeaves);
});

app.post('/api/employee/leaves', authenticateToken, authorizeRole(['employee']), (req, res) => {
  const newLeave = { id: Date.now(), userId: req.user.id, status: 'Pending', ...req.body };
  leaves.push(newLeave);
  logAction('Leave Requested', `Employee ${req.user.username} requested leave`);
  res.status(201).json(newLeave);
});


// Start Server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
