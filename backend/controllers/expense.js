const { where } = require("sequelize");
const Expense = require("../models/expense");
const User = require("../models/user");
const AWS = require("aws-sdk");
require("dotenv").config();

function uploadToS3(data, fileName) {
  const BUCKET_NAME = process.env.S3_BUCKET_NAME;
  const IAM_USER_KEY = process.env.AWS_ACCESS_KEY_ID;
  const IAM_USER_SECRET = process.env.AWS_SECRET_ACCESS_KEY;

  const s3bucket = new AWS.S3({
    accessKeyId: IAM_USER_KEY,
    secretAccessKey: IAM_USER_SECRET,
  });

  const params = {
    Bucket: BUCKET_NAME,
    Key: fileName,
    Body: data,
    ACL: "public-read",
  };

  return new Promise((resolve, reject) => {
    s3bucket.upload(params, (err, s3response) => {
      if (err) {
        console.error("Error uploading to S3:", err);
        reject(err);
      } else {
        resolve(s3response.Location);
      }
    });
  });
}

const downloadexpense = async (req, res) => {
  try {
    const expenses = await req.user.getExpenses();
    const userId = req.user.id;

    const stringifiedExpense = JSON.stringify(expenses);
    const fileName = `Expense${userId}/${new Date().toISOString()}.txt`;
    const fileURL = await uploadToS3(stringifiedExpense, fileName);

    res.status(200).json({ fileURL, success: true });
  } catch (error) {
    console.error("Error in downloadexpense:", error);
    res.status(500).json({ success: false, message: "Failed to download expenses" });
  }
};

const addExpense = async (req, res) => {
  const { amount, description, category } = req.body;
  try {
    const userId = req.user.id;

    const expense = await Expense.create({ amount, description, category, userId });
    const totalExpense = await Expense.sum("amount", { where: { userId } });

    await User.update({ totalExpense }, { where: { id: userId } });

    res.status(200).json(expense);
  } catch (error) {
    console.error("Error adding expense:", error);
    res.status(500).send("Server error");
  }
};

const getExpenses = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;

    const expenses = await Expense.findAll({ where: { userId }, limit, offset });
    res.status(200).json(expenses);
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).send("Server error");
  }
};

const editExpense = async (req, res) => {
  const { expenseId } = req.params; // ID of the expense to be updated
  const { amount, description, category } = req.body; // Updated fields

  try {
    // Find the expense by its ID
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const userId = req.user.id;

      expense.amount = amount;
      expense.description = description;
      expense.category = category;

    // Save the updated expense
    await expense.save();

    // Recalculate and update the user's total expense
    const totalExpense = await Expense.sum("amount", { where: { userId } });
    await User.update({ totalExpense }, { where: { id: userId } });

    res.status(200).json({ message: "Expense updated successfully", expense });
  } catch (error) {
    console.error("Error editing expense:", error);
    res.status(500).send("Server error");
  }
};


const deleteExpense = async (req, res) => {
  const { expenseId } = req.params;
  try {
    const expense = await Expense.findByPk(expenseId);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    const userId = req.user.id;
    const user = await User.findByPk(userId);
    user.totalExpense -= expense.amount;
    await user.save();

    await expense.destroy();

    res.status(200).json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Error deleting expense:", error);
    res.status(500).send("Server error");
  }
};

module.exports = { addExpense, getExpenses,editExpense, deleteExpense, downloadexpense };
