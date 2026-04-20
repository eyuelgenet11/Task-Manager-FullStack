const express = require('express');
const { register, login, getAllUsers, promoteUser } = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/users', authMiddleware, roleMiddleware('admin'), getAllUsers);
router.put('/promote/:userId', authMiddleware, roleMiddleware('admin'), promoteUser);

module.exports = router;
