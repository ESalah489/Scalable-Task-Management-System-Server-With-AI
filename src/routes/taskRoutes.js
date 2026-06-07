const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const rateLimiter = require('../middleware/rateLimiter');

// Apply rate limiting to all task routes
router.use(rateLimiter);

// Task CRUD operations
router.post('/tasks', taskController.createTask);

// Filtering and search
router.get('/tasks/status/:status', taskController.filterByStatus);
router.get('/tasks/search', taskController.searchByTitle);

router.get('/tasks', taskController.getAllTasks);
router.get('/tasks/:id', taskController.getTaskById);
router.put('/tasks/:id', taskController.updateTask);
router.delete('/tasks/:id', taskController.deleteTask);


module.exports = router;