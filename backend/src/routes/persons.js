const { Router } = require("express");
const personService = require("../services/personService");

const router = Router();

router.get("/project/:projectId", async (req, res) => {
  try {
    const persons = await personService.getByProject(Number(req.params.projectId));
    res.json(persons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const person = await personService.getById(Number(req.params.id));
    if (!person) return res.status(404).json({ error: "Person not found" });
    res.json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id/ledger", async (req, res) => {
  try {
    const ledger = await personService.getLedger(Number(req.params.id));
    if (!ledger) return res.status(404).json({ error: "Person not found" });
    res.json(ledger);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { project_id, name, role, contact } = req.body;
    if (!project_id || !name) return res.status(400).json({ error: "project_id and name are required" });
    const person = await personService.create({ project_id, name, role, contact });
    res.status(201).json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, role, contact } = req.body;
    const person = await personService.update(Number(req.params.id), { name, role, contact });
    if (!person) return res.status(404).json({ error: "Person not found" });
    res.json(person);
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Person not found" });
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const person = await personService.getById(Number(req.params.id));
    if (!person) return res.status(404).json({ error: "Person not found" });
    await personService.remove(Number(req.params.id));
    res.json({ success: true });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Person not found" });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
