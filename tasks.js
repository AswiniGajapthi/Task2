const express = require('express');
const Task = require('../models/task');
const router = express.Router();

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Public
router.get('/', async (req, res, next) => {
    try {
        const { search, completed } = req.query;
        const query = {};
        
        // Filter by completion status if provided
        if (completed === 'true' || completed === 'false') {
            query.completed = completed === 'true';
        }
        
        // Search in title and description if search query is provided
        if (search) {
            query.$text = { $search: search };
        }
        
        const tasks = await Task.find(query).sort({ createdAt: -1 });
        
        res.status(200).json({
            status: 'success',
            results: tasks.length,
            data: {
                tasks
            }
        });
    } catch (error) {
        next(error);
    }
});

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
router.post('/', async (req, res, next) => {
    try {
        const { title, description, completed } = req.body;
        
        if (!title || typeof title !== 'string' || title.trim() === '') {
            return res.status(400).json({
                status: 'error',
                message: 'Title is required and must be a non-empty string'
            });
        }
        
        const newTask = await Task.create({
            title: title.trim(),
            description: description ? description.trim() : '',
            completed: completed || false
        });
        
        res.status(201).json({
            status: 'success',
            data: {
                task: newTask
            }
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                status: 'error',
                message: 'Validation Error',
                errors: Object.values(error.errors).map(err => err.message)
            });
        }
        next(error);
    }
});

// @desc    Get a single task
// @route   GET /api/tasks/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                status: 'error',
                message: 'Task not found'
            });
        }
        
        res.status(200).json({
            status: 'success',
            data: {
                task
            }
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid task ID format'
            });
        }
        next(error);
    }
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Public
router.put('/:id', async (req, res, next) => {
    try {
        const { title, description, completed } = req.body;
        const updateData = {};
        
        if (title !== undefined) {
            if (typeof title !== 'string' || title.trim() === '') {
                return res.status(400).json({
                    status: 'error',
                    message: 'Title must be a non-empty string'
                });
            }
            updateData.title = title.trim();
        }
        
        if (description !== undefined) {
            updateData.description = typeof description === 'string' ? description.trim() : '';
        }
        
        if (completed !== undefined) {
            if (typeof completed !== 'boolean') {
                return res.status(400).json({
                    status: 'error',
                    message: 'Completed must be a boolean value'
                });
            }
            updateData.completed = completed;
        }
        
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        
        if (!task) {
            return res.status(404).json({
                status: 'error',
                message: 'Task not found'
            });
        }
        
        res.status(200).json({
            status: 'success',
            data: {
                task
            }
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                status: 'error',
                message: 'Validation Error',
                errors: Object.values(error.errors).map(err => err.message)
            });
        }
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid task ID format'
            });
        }
        next(error);
    }
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
router.delete('/:id', async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                status: 'error',
                message: 'Task not found'
            });
        }
        
        res.status(204).json({
            status: 'success',
            data: null
        });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid task ID format'
            });
        }
        next(error);
    }
});

module.exports = router;
