import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files from Vite build (production)
app.use(express.static(path.join(__dirname, "dist")));

const DATA_DIR = path.join(__dirname, "data");

// Helper to read JSON file
const readJson = (file) => {
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) return [];
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (e) {
    console.error(`Error reading ${file}:`, e);
    return [];
  }
};

// Helper to write JSON file
const writeJson = (file, data) => {
  const filePath = path.join(DATA_DIR, file);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (e) {
    console.error(`Error writing ${file}:`, e);
    return false;
  }
};

// GET all data
app.get("/api/dashboard", (req, res) => {
  const data = {
    dashy_bookmarks: readJson("bookmarks.json"),
    dashy_tasks: readJson("tasks.json"),
    dashy_notes: readJson("notes.json"),
    dashy_layout: readJson("layout.json"),
    dashy_weather: readJson("weather.json"),
    dashy_meds: readJson("meds.json"),
  };
  res.json(data);
});

// POST to update specific data
app.post("/api/sync/:type", (req, res) => {
  const { type } = req.params;
  const content = req.body;

  let file = "";
  switch (type) {
    case "dashy_bookmarks":
      file = "bookmarks.json";
      break;
    case "dashy_tasks":
      file = "tasks.json";
      break;
    case "dashy_notes":
      file = "notes.json";
      break;
    case "dashy_layout":
      file = "layout.json";
      break;
    case "dashy_weather":
      file = "weather.json";
      break;
    case "dashy_meds":
      file = "meds.json";
      break;
    default:
      return res.status(400).json({ error: "Invalid type" });
  }

  if (writeJson(file, content)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: "Write failed" });
  }
});

// Fallback to index.html for SPA routing (must be last)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
