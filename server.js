// ===== server.js =====
// Main server file, Express server start aur routes define

import express from "express"; // Express import
import mongoose from "mongoose"; // MongoDB connect ke liye
import dotenv from "dotenv"; // Environment variables load ke liye
import path from "path";
import { fileURLToPath } from "url";
import { urlShort, getOriginalUrl } from "./Controllers/url.js"; // Controllers import

dotenv.config(); // Load .env file

const app = express(); // Express app create
const port = process.env.PORT || 3001; // Port set, agar .env me nahi hai to 3001

// __dirname for ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== Middleware =====
app.use(express.urlencoded({ extended: true })); // Form data parse
app.use(express.json()); // JSON body parse
app.use(express.static(path.join(__dirname, "Public"))); // Public folder serve (CSS/JS)

// ===== EJS =====
app.set("view engine", "ejs"); // View engine EJS
app.set("views", path.join(__dirname, "views")); // Views folder set

// ===== MongoDB connection =====
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME || "NodeJS_URL_DATA",
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Connection Error:", err.message));

// ===== Routes =====
app.get("/", (req, res) => {
  // Home page
  res.render("server", { shortUrl: null, error: null, info: null });
});
app.post("/shorten", urlShort); // URL shorten ke liye POST
app.get("/:shortCode", getOriginalUrl); // Short URL redirect

// ===== Start server =====
app.listen(port, () =>
  console.log(`🚀 Server running at http://localhost:${port}`)
);
