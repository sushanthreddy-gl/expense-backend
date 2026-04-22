// server.js
import dotenv from "dotenv";
dotenv.config();
import "express-async-errors";
import express from "express";
import cors from "cors";
import { connectDB } from "./src/config/db.js";
import errorHandler from "./src/middleware/errorHandler.js";

import searchUsers from "./src/routes/users.js";
import authRoutes from "./src/routes/auth.js";
import groupRoutes from "./src/routes/groups.js";
import expenseRoutes from "./src/routes/expenses.js";
import settlementRoutes from "./src/routes/settlements.js";
import analyticsRoutes from "./src/routes/analytics.js";
import aiExpenseRoutes from "./src/routes/aiExpense.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get("/ping", (req, res) => res.json({ message: "pong" }));

app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settlements", settlementRoutes);
app.use("/api/users", searchUsers);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiExpenseRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to DB", err);
    process.exit(1);
  });
