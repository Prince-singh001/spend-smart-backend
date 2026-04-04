const Expense = require("../models/Expense");
const XLSX = require("xlsx");

// Add Expense
exports.addExpense = async (req, res) => {
  const userId = req.user.id;

  try {
    const { icon, category, amount, date } = req.body;

    if (!category || !amount || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (Number(amount) <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be greater than 0" });
    }

    const newExpense = new Expense({
      userId,
      icon: icon || "",
      title: category.trim(),
      category: category.trim(),
      amount: Number(amount),
      date: new Date(date),
    });

    await newExpense.save();

    res.status(201).json({
      message: "Expense added successfully",
      data: newExpense,
    });
  } catch (error) {
    console.error("Add Expense Error:", error);

    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// Get All Expenses
exports.getAllExpense = async (req, res) => {
  const userId = req.user.id;

  try {
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    res.status(200).json({
      message: "Expenses fetched successfully",
      data: expenses,
    });
  } catch (error) {
    console.error("Get All Expense Error:", error);

    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// Delete Expense
exports.deleteExpense = async (req, res) => {
  const userId = req.user.id;

  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    await Expense.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete Expense Error:", error);

    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// Download Expense Excel
exports.downloadExpenseExcel = async (req, res) => {
  const userId = req.user.id;

  try {
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    const data = expenses.map((item) => ({
      Title: item.title || item.category,
      Category: item.category,
      Amount: item.amount,
      Date: item.date ? new Date(item.date).toISOString().split("T")[0] : "",
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=expense_details.xlsx"
    );

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.send(buffer);
  } catch (error) {
    console.error("Download Expense Excel Error:", error);

    res.status(500).json({
      message: "Error downloading Excel",
      error: error.message,
    });
  }
};