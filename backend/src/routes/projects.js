const { Router } = require("express");
const projectService = require("../services/projectService");

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const projects = await projectService.getAll();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const project = await projectService.getById(Number(req.params.id));
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const project = await projectService.create({ name, description });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const project = await projectService.update(Number(req.params.id), { name, description });
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Project not found" });
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const project = await projectService.getById(Number(req.params.id));
    if (!project) return res.status(404).json({ error: "Project not found" });
    await projectService.remove(Number(req.params.id));
    res.json({ success: true });
  } catch (err) {
    if (err.code === "P2025") return res.status(404).json({ error: "Project not found" });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
