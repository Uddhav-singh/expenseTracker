const express = require('express');
const router = express.Router();
const authMiddleware  = require('../middleware/authMiddleware');
const { addExpense, getExpenses,editExpense, deleteExpense, downloadexpense } = require('../controllers/expense');

// const router = express.Router();


console.log(addExpense, getExpenses)
router.post('/expenses', authMiddleware, addExpense);
router.get('/expenses', authMiddleware, getExpenses);
router.get('/download', authMiddleware, downloadexpense);
router.post('/expenses/:expenseId', authMiddleware, editExpense);
router.delete('/expenses/:expenseId', authMiddleware, deleteExpense);


module.exports = router;
