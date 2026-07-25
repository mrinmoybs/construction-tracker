function validateTransaction(req, res, next) {
  const { person_id, amount, type, date, side, project_id } = req.body;
  const errors = [];

  if (!project_id || typeof project_id !== "number") errors.push("project_id is required and must be a number");
  if (!person_id || typeof person_id !== "number") errors.push("person_id is required and must be a number");
  if (!amount || amount <= 0) errors.push("amount must be greater than 0");
  if (!date || isNaN(Date.parse(date))) errors.push("valid date is required");
  if (!type || !["investment", "expense", "income", "transfer"].includes(type)) errors.push("type must be investment/expense/income/transfer");
  if (type !== "transfer" && !side) errors.push("side is required for non-transfer transactions");
  if (type !== "transfer" && side && !["debit", "credit"].includes(side)) errors.push("side must be debit or credit");
  if (type === "transfer") {
    if (!req.body.counterparty_person_id || req.body.counterparty_person_id === person_id) {
      errors.push("transfer requires a different counterparty_person_id");
    }
  }

  if (errors.length > 0) return res.status(400).json({ errors });
  next();
}

module.exports = { validateTransaction };
