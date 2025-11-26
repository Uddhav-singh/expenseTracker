const sequelize = require("../config/userdb");
const User = require("../models/user");
const Expense = require("../models/expense");
const { where } = require("sequelize");

const showleaderboard = async (req, res) => {

  const userId = req.user.id;
  
    try {
      const users = await User.findAll({
          attributes: ['username', 'totalExpense'],
          where: {id: userId},
          order: [['totalExpense', 'DESC']]
      });

      res.json(users);

    // res.json(users);
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    res.status(500).send("Server error");
  }
};



module.exports = showleaderboard;

