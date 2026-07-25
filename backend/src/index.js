const express = require("express");
const cors = require("cors");
require("dotenv").config();
const projectRoutes = require("./routes/projects");
const personRoutes = require("./routes/persons");
const transactionRoutes = require("./routes/transactions");

const app = express();
const { execSync } = require("child_process");
if (process.env.NODE_ENV === "production") {
  execSync(`${process.execPath} node_modules/prisma/build/index.js migrate deploy`, { stdio: "inherit" });
}
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/projects", projectRoutes);
app.use("/api/persons", personRoutes);
app.use("/api/transactions", transactionRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});