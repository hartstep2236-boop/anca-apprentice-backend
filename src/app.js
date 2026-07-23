require("dotenv").config();

const express = require("express");
const cors = require("cors");

const path = require('path');
const testRoutes = require("./routes/test");
const codeRoutes = require("./routes/codes");
const authRoutes = require("./routes/auth");
const imageRoutes = require("./routes/images");
const apprenticeRoutes = require("./routes/apprentices");
const portalRoutes = require("./routes/portal");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'anca-apprenticeV2', 'anca-apprentice-portal-premium-v2')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use("/api", testRoutes);
app.use("/api", codeRoutes);
app.use("/api", authRoutes);
app.use("/api", imageRoutes);
app.use("/api", apprenticeRoutes);
app.use("/api", portalRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ANCA Apprentice Backend API",
    version: "1.0.0",
  });
});

module.exports = app;