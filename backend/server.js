import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import { Parser } from "json2csv";
import fs from "fs";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Setup database with default data
const db = new Low(new JSONFile("db.json"), { expenses: [] });
await db.read();

// --- Routes ---
app.get("/api/expenses", (req, res) => {
  res.json(db.data.expenses);
});

app.post("/api/expenses", async (req, res) => {
  const newExpense = { id: Date.now(), ...req.body };
  db.data.expenses.push(newExpense);
  await db.write();
  res.status(201).json(newExpense);
});

app.get("/api/export", (req, res) => {
  const parser = new Parser();
  const csv = parser.parse(db.data.expenses);
  fs.writeFileSync("expenses.csv", csv);
  res.download("expenses.csv");
});

// Delete an expense
app.delete("/api/expenses/:id", async (req, res) => {
  const id = Number(req.params.id);
  db.data.expenses = db.data.expenses.filter(exp => exp.id !== id);
  await db.write();
  res.status(200).json({ message: "Deleted" });
});

// Update an expense
app.put("/api/expenses/:id", async (req, res) => {
  const id = Number(req.params.id);
  const index = db.data.expenses.findIndex(exp => exp.id === id);
  if (index === -1) return res.status(404).json({ message: "Not found" });
  db.data.expenses[index] = { id, ...req.body };
  await db.write();
  res.status(200).json(db.data.expenses[index]);
});


// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
