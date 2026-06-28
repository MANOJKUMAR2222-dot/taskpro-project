const express = require('express');
const router = express.Router();
const { getAllTasks, createTask, updateTask, deleteTask, getStats } = require('../controllers/taskController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// stats BEFORE /:id so it doesn't get matched as an id
router.get('/stats/summary', (req, res, next) => getStats(req, res).catch(next));
router.get('/', (req, res, next) => getAllTasks(req, res).catch(next));
router.post('/', (req, res, next) => createTask(req, res).catch(next));
router.put('/:id', (req, res, next) => updateTask(req, res).catch(next));
router.delete('/:id', (req, res, next) => deleteTask(req, res).catch(next));

module.exports = router;
