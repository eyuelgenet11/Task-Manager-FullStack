const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

const Task = {
    async getAllTasks({ search, status, userId, role, page = 1, limit = 10 }) {
        let queryStr = 'SELECT * FROM tasks WHERE 1=1';
        let countQueryStr = 'SELECT COUNT(*) as total FROM tasks WHERE 1=1';
        const params = [];

        if (role !== 'admin') {
            queryStr += ' AND user_id = ?';
            countQueryStr += ' AND user_id = ?';
            params.push(userId);
        }

        if (status && status !== 'all') {
            queryStr += ' AND status = ?';
            countQueryStr += ' AND status = ?';
            params.push(status);
        }

        if (search) {
            queryStr += ' AND LOWER(title) LIKE ?';
            countQueryStr += ' AND LOWER(title) LIKE ?';
            params.push(`%${search.toLowerCase()}%`);
        }

        const offset = (page - 1) * limit;
        const totalResult = await db.get(countQueryStr, params);
        const totalItems = totalResult.total;
        
        queryStr += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        const finalParams = [...params, limit, offset];
        
        const tasks = await db.query(queryStr, finalParams);
        
        return {
            tasks,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                totalItems,
                totalPages: Math.ceil(totalItems / limit),
                hasNextPage: page * limit < totalItems,
                hasPrevPage: page > 1
            }
        };
    },

    async findTaskById(id) {
        return await db.get('SELECT * FROM tasks WHERE id = ?', [id]);
    },

    async createTask({ title, description, userId }) {
        const id = uuidv4();
        await db.run(
            'INSERT INTO tasks (id, title, description, status, user_id) VALUES (?, ?, ?, ?, ?)',
            [id, title, description, 'pending', userId]
        );
        return await this.findTaskById(id);
    },

    async updateTask(id, updates) {
        const fields = Object.keys(updates);
        if (fields.length === 0) return await this.findTaskById(id);

        const setClause = fields.map(field => `${field} = ?`).join(', ');
        const params = [...Object.values(updates), id];

        await db.run(`UPDATE tasks SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
        return await this.findTaskById(id);
    },

    async deleteTask(id) {
        await db.run('DELETE FROM tasks WHERE id = ?', [id]);
    }
};

module.exports = Task;
