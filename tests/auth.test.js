// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';


describe('RBAC Authorization Tests', () => {
    let adminToken, managerToken, employeeToken;

    beforeAll(async () => {
        // Generate Tokens
        const adminRes = await request(app).post('/api/login').send({ username: 'admin', password: 'password' });
        adminToken = adminRes.body.token;

        const managerRes = await request(app).post('/api/login').send({ username: 'manager', password: 'password' });
        managerToken = managerRes.body.token;

        const employeeRes = await request(app).post('/api/login').send({ username: 'employee', password: 'password' });
        employeeToken = employeeRes.body.token;
    });

    it('Admin should access admin route', async () => {
        const res = await request(app).get('/api/admin-only').set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.secret).toBe('Top Secret Admin Data');
    });

    it('Manager should NOT access admin route', async () => {
        const res = await request(app).get('/api/admin-only').set('Authorization', `Bearer ${managerToken}`);
        expect(res.status).toBe(403);
    });

    it('Manager should access manager route', async () => {
        const res = await request(app).get('/api/manager-only').set('Authorization', `Bearer ${managerToken}`);
        expect(res.status).toBe(200);
        expect(res.body.secret).toBe('Manager Level Access');
    });

    it('Employee should NOT access manager route', async () => {
        const res = await request(app).get('/api/manager-only').set('Authorization', `Bearer ${employeeToken}`);
        expect(res.status).toBe(403);
    });

    it('Dashboard returns correct data for Admin', async () => {
        const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${adminToken}`);
        expect(res.body.role).toBe('admin');
        expect(res.body.data.sensitiveMetrics).toBeDefined();
    });

    it('Dashboard returns correct data for Employee', async () => {
        const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${employeeToken}`);
        expect(res.body.role).toBe('employee');
        expect(res.body.data.tasks).toBeDefined();
        expect(res.body.data.sensitiveMetrics).toBeUndefined();
    });
});
