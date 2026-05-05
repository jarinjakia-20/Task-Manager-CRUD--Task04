const express = require('express');
const router = express.Router();

const taskController = require('../controllers/taskController');

const { verifyToken } = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

router.post('/', verifyToken, taskController.createTask);
router.get('/', verifyToken, taskController.getMyTasks);
router.get('/all', verifyToken, checkRole('admin'), taskController.getAllTasks);
router.put('/:id', verifyToken, taskController.updateTask);
router.delete('/:id', verifyToken, taskController.deleteTask);

module.exports = router;