const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res, next) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password || !role) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        if (!['admin', 'user'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const existingUser = await User.findUserByUsername(username);
        if (existingUser) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.createUser({
            username,
            password: hashedPassword,
            role
        });

        const { password: _, ...userWithoutPassword } = newUser;
        res.status(201).json({
            message: 'User registered successfully',
            user: userWithoutPassword
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const user = await User.findUserByUsername(username);
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        const { password: _, ...userWithoutPassword } = user;
        res.status(200).json({
            message: 'Login successful',
            token,
            user: userWithoutPassword
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.getAllUsers();
        const usersWithoutPassword = users.map(u => {
            const { password: _, ...rest } = u;
            return rest;
        });

        res.status(200).json({
            message: 'Users retrieved successfully',
            users: usersWithoutPassword
        });
    } catch (error) {
        next(error);
    }
};

const promoteUser = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const user = await User.findUserById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const updatedUser = await User.updateUserRole(userId, 'admin');
        const { password: _, ...userWithoutPassword } = updatedUser;

        res.status(200).json({
            message: 'User promoted to admin',
            user: userWithoutPassword
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getAllUsers,
    promoteUser
};
