const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const Expense = require("../models/Expense");
const Income = require("../models/Income");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // User wise data
    const incomes = await Income.find({ userId });
    const expenses = await Expense.find({ userId });

    //  Total calculate
    const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalBalance = totalIncome - totalExpense;

    // Recent transactions
    const recentTransactions = [
      ...incomes.map((i) => ({
        title: i.source || "Income",
        category: "Income",
        amount: `+ ₹${i.amount}`,
        amountColor: "text-emerald-600",
        date: new Date(i.createdAt).toLocaleDateString(),
      })),
      ...expenses.map((e) => ({
        title: e.category || "Expense",
        category: "Expense",
        amount: `- ₹${e.amount}`,
        amountColor: "text-rose-600",
        date: new Date(e.createdAt).toLocaleDateString(),
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    //FINAL RESPONSE
    res.json({
      totalIncome,
      totalExpense,
      totalBalance,
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
