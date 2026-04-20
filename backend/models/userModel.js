const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

const User = {
    async getAllUsers() {
        return await db.query('SELECT id, username, role, created_at FROM users ORDER BY created_at DESC');
    },

    async findUserByUsername(username) {
        return await db.get('SELECT * FROM users WHERE username = ?', [username]);
    },

    async findUserById(id) {
        return await db.get('SELECT * FROM users WHERE id = ?', [id]);
    },

    async createUser({ username, password, role }) {
        const id = uuidv4();
        await db.run(
            'INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)',
            [id, username, password, role]
        );
        return await this.findUserById(id);
    },

    async updateUserRole(id, role) {
        await db.run('UPDATE users SET role = ? WHERE id = ?', [role, id]);
        return await this.findUserById(id);
    }
};

module.exports = User;
