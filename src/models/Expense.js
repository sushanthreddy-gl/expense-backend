import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  category: { type: String, default: "Uncategorized" },
  description: { type: String },
  attachmentUrl: { type: String },
  type: { type: String, enum: ["group", "personal"], default: "group" },
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },

  // User must enter the exact date the payment was made
  date: { type: Date, required: true }

}, { timestamps: true });

const Expense = mongoose.model("Expense", expenseSchema);
export default Expense;
