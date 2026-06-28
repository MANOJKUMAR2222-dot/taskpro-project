const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/register', (req, res, next) => register(req, res).catch(next));
router.post('/login', (req, res, next) => login(req, res).catch(next));
router.get('/profile', authenticateToken, (req, res, next) => getProfile(req, res).catch(next));

module.exports = router;
