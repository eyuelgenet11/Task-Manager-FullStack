const request = require('supertest');
const app = require('../../app');
const db = require('../../db/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

describe('Task Management API Integration Tests', () => {
    let adminToken;
    let userToken;
    let adminId;
    let userId;
    let taskId;

    beforeAll(async () => {
        await db.run('DELETE FROM tasks');
        await db.run('DELETE FROM users');

        adminId = uuidv4();
        const adminPass = await bcrypt.hash('admin123', 10);
        await db.run('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', [adminId, 'admin_test', adminPass, 'admin']);

        userId = uuidv4();
        const userPass = await bcrypt.hash('user123', 10);
        await db.run('INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)', [userId, 'user_test', userPass, 'user']);

        const adminLogin = await request(app).post('/api/auth/login').send({ username: 'admin_test', password: 'admin123' });
        adminToken = adminLogin.body.token;

        const userLogin = await request(app).post('/api/auth/login').send({ username: 'user_test', password: 'user123' });
        userToken = userLogin.body.token;
    });

    test('POST /api/auth/register - success', async () => {
        const res = await request(app).post('/api/auth/register').send({
            username: 'new_user',
            password: 'password123',
            role: 'user'
        });
        expect(res.statusCode).toBe(201);
        expect(res.body.user.username).toBe('new_user');
    });

    test('POST /api/auth/login - failure', async () => {
        const res = await request(app).post('/api/auth/login').send({
            username: 'user_test',
            password: 'wrongpassword'
        });
        expect(res.statusCode).toBe(401);
    });

    test('GET /api/auth/users - admin only', async () => {
        const res = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${adminToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.users.length).toBeGreaterThan(0);

        const res2 = await request(app).get('/api/auth/users').set('Authorization', `Bearer ${userToken}`);
        expect(res2.statusCode).toBe(403);
    });

    test('POST /api/tasks - create task', async () => {
        const res = await request(app).post('/api/tasks').set('Authorization', `Bearer ${userToken}`).send({
            title: 'User Task',
            description: 'Test description'
        });
        expect(res.statusCode).toBe(201);
        taskId = res.body.task.id;
    });

    test('GET /api/tasks - search and pagination', async () => {
        const res = await request(app).get('/api/tasks?search=User&page=1&limit=5').set('Authorization', `Bearer ${userToken}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.tasks.length).toBe(1);
        expect(res.body.pagination.totalItems).toBe(1);
    });

    test('PUT /api/tasks/:id - authorization check', async () => {
        const res = await request(app).put(`/api/tasks/${taskId}`).set('Authorization', `Bearer ${adminToken}`).send({
            title: 'Updated by Admin'
        });
        expect(res.statusCode).toBe(200);

        const res2 = await request(app).put(`/api/tasks/${taskId}`).set('Authorization', `Bearer ${userToken}`).send({
            title: 'Updated by Owner'
        });
        expect(res2.statusCode).toBe(200);
    });

    test('DELETE /api/tasks/:id - owner vs admin', async () => {
        const res = await request(app).delete(`/api/tasks/${taskId}`).set('Authorization', `Bearer ${adminToken}`);
        expect(res.statusCode).toBe(200);
    });
});
