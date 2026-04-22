// src/seed/seed.js
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Group from "../models/Group.js";
import Expense from "../models/Expense.js";

function randomFromArray(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function createPersonalExpensesForUser(user, monthsBack = 3) {
  const categories = ["Food", "Travel", "Shopping", "Groceries", "Bills", "Entertainment"];
  const descriptions = ["Lunch", "Coffee", "Snacks", "Cab", "Groceries", "Movie", "Recharge", "Shopping"];

  const today = new Date();

  for (let m = 0; m < monthsBack; m++) {
    const monthDate = new Date(today);
    monthDate.setMonth(today.getMonth() - m);

    const count = randomInt(10, 20); // 10–20 expenses per month

    for (let i = 0; i < count; i++) {
      const d = new Date(monthDate);
      d.setDate(randomInt(1, 28));
      d.setHours(randomInt(0, 23), randomInt(0, 59));

      await Expense.create({
        amount: randomInt(50, 800),
        paidBy: user._id,
        participants: [user._id],
        description: randomFromArray(descriptions),
        category: randomFromArray(categories),
        type: "personal",
        date: d
      });
    }
  }
}

async function createGroupExpenses(group, users) {
  const categories = ["Food", "Travel", "Fun", "Hotel", "Misc"];
  const descriptions = ["Breakfast", "Lunch", "Dinner", "Cab Ride", "Snacks", "Drinks"];

  const baseDate = new Date("2025-11-26T08:00:00Z");

  for (let day = 0; day < 3; day++) {
    for (let i = 0; i < 5; i++) {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() + day);
      date.setHours(9 + i, randomInt(0, 59));

      // Pick random payer
      const payer = randomFromArray(users);

      // Pick 2–5 participants
      const numberOfParticipants = randomInt(2, users.length);
      const participants = [...users].sort(() => Math.random() - 0.5).slice(0, numberOfParticipants);

      await Expense.create({
        amount: randomInt(200, 2500),
        paidBy: payer._id,
        participants: participants.map(u => u._id),
        description: randomFromArray(descriptions),
        category: randomFromArray(categories),
        type: "group",
        groupId: group._id,
        date
      });
    }
  }
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to DB for seeding");

  await User.deleteMany({});
  await Group.deleteMany({});
  await Expense.deleteMany({});

  console.log("Cleared existing data");

  // Create 5 users
  const password = await bcrypt.hash("password123", 10);
  const users = await User.insertMany([
    { username: "Alice", email: "alice@example.com", passwordHash: password },
    { username: "Bob", email: "bob@example.com", passwordHash: password },
    { username: "Carol", email: "carol@example.com", passwordHash: password },
    { username: "Dave", email: "dave@example.com", passwordHash: password },
    { username: "Eve", email: "eve@example.com", passwordHash: password }
  ]);

  console.log("Created 5 users");

  // Personal expenses for each user
  for (const user of users) {
    await createPersonalExpensesForUser(user, 3);
    console.log(`Created personal expenses for ${user.username}`);
  }

  // Create 2 groups
  const group1 = await Group.create({
    name: "Goa Trip",
    members: users.map(u => u._id),
    createdBy: users[0]._id
  });

  const group2 = await Group.create({
    name: "Office Outing",
    members: users.map(u => u._id),
    createdBy: users[1]._id
  });

  console.log("Created 2 groups");

  // Group expenses for both groups
  await createGroupExpenses(group1, users);
  console.log("Created group expenses for Group 1");

  await createGroupExpenses(group2, users);
  console.log("Created group expenses for Group 2");

  console.log("Seeding complete!");
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
