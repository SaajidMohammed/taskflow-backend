const express = require('express');
const router = express.Router();
const todoController = require('../controllers/todoController');

// --- Base path for all routes in this file will be '/api/todos' ---

// GET /api/todos - Retrieve all todos
router.get('/', todoController.getAllTodos);

// GET /api/todos/:id - Retrieve a single todo
router.get('/:id', todoController.getTodoById);

// POST /api/todos - Create a new todo
router.post('/', todoController.createTodo);

// PUT /api/todos/:id - Update an existing todo (e.g., toggle completed)
router.put('/:id', todoController.updateTodo);

// DELETE /api/todos/:id - Delete a todo
router.delete('/:id', todoController.deleteTodo);

module.exports = router;