const Task = require('../models/taskModel');

const getTasks = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, status, search } = req.query;
        let finalStatus = status;
        if (status === 'all') finalStatus = undefined;

        const result = await Task.getAllTasks({
            page,
            limit,
            status: finalStatus,
            search,
            userId: req.user.id,
            role: req.user.role
        });

        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const createTaskHandler = async (req, res, next) => {
    try {
        const { title, description } = req.body;
        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }
        const task = await Task.createTask({
            title,
            description,
            userId: req.user.id
        });
        res.status(201).json({ message: 'Task created successfully', task });
    } catch (error) {
        next(error);
    }
};

const updateTaskHandler = async (req, res, next) => {
    try {
        const { id } = req.params;
        const task = await Task.findTaskById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const updatedTask = await Task.updateTask(id, req.body);
        res.status(200).json({ message: 'Task updated successfully', task: updatedTask });
    } catch (error) {
        next(error);
    }
};

const deleteTaskHandler = async (req, res, next) => {
    try {
        const { id } = req.params;
        const task = await Task.findTaskById(id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await Task.deleteTask(id);
        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTasks,
    createTaskHandler,
    updateTaskHandler,
    deleteTaskHandler
};
