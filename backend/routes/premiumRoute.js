const express = require('express');
const router = express.Router();
const showleaderboard = require('../controllers/premiumController');
const authMiddleware = require('../middleware/authMiddleware');
const downloadexpense = require('../controllers/expense')

router.get('/showleaderboard', authMiddleware, showleaderboard);
// router.get('/download', downloadexpense);

module.exports = router;