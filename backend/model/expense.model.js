import mongoose from "mongoose"

const expenseSchema = new mongoose.Schema(
  {
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
    title: String,
    amount: Number,
    category: String,
    type: { type: String, enum: ['expense', 'settlement'], default: 'expense' },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    splitBetween: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        share: Number
      }
    ]
  },
  { timestamps: true }
);

const Expense = mongoose.model("Expense", expenseSchema)

export default Expense
