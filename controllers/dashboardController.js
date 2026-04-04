const Income = require("../models/Income");
const Expense = require("../models/Expense");
const { isValidObjectId, Types } = require("mongoose");

exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    if (!isValidObjectId(userId)) {
      return res.status(400).json({ message: "Invalid User ID" });
    }

    const userObjectId = new Types.ObjectId(userId);

    // totals
    const totalIncomeAgg = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalExpenseAgg = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalIncome = totalIncomeAgg[0]?.total || 0;
    const totalExpense = totalExpenseAgg[0]?.total || 0;
    const totalBalance = totalIncome - totalExpense;

    // recent transactions
    const incomes = await Income.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .limit(5);

    const expenses = await Expense.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .limit(5);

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
      totalBalance,
      totalIncome,
      totalExpense,
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
