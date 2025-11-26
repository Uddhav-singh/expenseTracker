const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const User = require("./models/user");
const Expense = require("./models/expense");
const sequelize = require("./config/userdb");


require('dotenv').config();


const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

const signUpRouter = require("./routes/signUpRoute");
const logInRouter = require("./routes/logInRoute");
const userExpenseRouter = require("./routes/userExpense");
const paymentRoutes = require("./routes/payment");
const isPrimiumUser = require("./routes/user");
const premiumRoute = require("./routes/premiumRoute");
const passwordRoute = require('./routes/passwordRoutes');
const downloadroute = require('./routes/userExpense')



// Serve static files from the frontend/public directory
app.use(express.static(path.join(__dirname, "../frontend/public")));
app.use("/css", express.static(path.join(__dirname, "../frontend/css")));
app.use("/js", express.static(path.join(__dirname, "../frontend/js")));


app.use("/user", signUpRouter);
app.use("/user", logInRouter);
app.use("/user", userExpenseRouter);

app.use("/api/payment", paymentRoutes);
app.use("/api/user", isPrimiumUser);
app.use("/premium", premiumRoute);

// password reset 
app.use('/password', passwordRoute);

// to download 
app.use('/user', downloadroute);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/public/home.html"));
});



const PORT = 3000;


sequelize.sync({ force: false }).then(() => {
  console.log("database is in sync");
  app.listen(PORT);
});
