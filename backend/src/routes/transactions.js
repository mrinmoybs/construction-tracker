const { Router } = require("express");
const transactionService = require("../services/transactionService");
const { validateTransaction } = require("../middleware/validate");

const router = Router();

router.get("/project/:projectId", async (req, res) => {
  try {
    const filters = {
      person_id: req.query.person_id,
      type: req.query.type,
      date_from: req.query.date_from,
      date_to: req.query.date_to,
    };
    const transactions = await transactionService.getByProject(Number(req.params.projectId), filters);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", validateTransaction, async (req, res) => {
  try {
    const result = await transactionService.create(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", validateTransaction, async (req, res) => {
  try {
    const existing = await transactionService.getById(Number(req.params.id));
    if (!existing) return res.status(404).json({ error: "Transaction not found" });
    const transaction = await transactionService.update(Number(req.params.id), req.body);
    res.json(transaction);
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Transaction not found" });
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await transactionService.getById(Number(req.params.id));
    if (!existing) return res.status(404).json({ error: "Transaction not found" });
    await transactionService.remove(Number(req.params.id));
    res.json({ success: true });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Transaction not found" });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
