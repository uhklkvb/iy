import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "uploads");
const META_FILE = path.join(__dirname, "videos.json");
const PORT = (process?.env?.PORT) || 3000;

await fs.mkdir(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage });

const app = express();
app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(UPLOADS_DIR));

async function readMeta() {
  try {
    const raw = await fs.readFile(META_FILE, "utf8");
    return JSON.parse(raw || "[]");
  } catch {
    return [];
  }
}

async function writeMeta(arr) {
  await fs.writeFile(META_FILE, JSON.stringify(arr, null, 2), "utf8");
}

app.get("/videos", async (req, res) => {
  const list = await readMeta();
  res.json(list);
});

app.post("/upload", upload.single("video"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const { title = "",
      import express from "express";
      import multer from "multer";
      import cors from "cors";
      import fs from "fs/promises";
      import path from "path";
      import { fileURLToPath } from "url";
      import sqlite3 from "sqlite3";
      import { open } from "sqlite";

      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      const UPLOADS_DIR = path.join(__dirname, "uploads");
      const DB_FILE = path.join(__dirname, "videos.db");
      const PORT = process.env.PORT || 3000;

      const storage = multer.diskStorage({
        destination: (req, file, cb) => cb(null, UPLOADS_DIR),
        filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
      });

      const upload = multer({ storage });

      const app = express();
      app.use(cors());
      app.use(express.json());
      app.use("/uploads", express.static(UPLOADS_DIR));

      // wrap server init in an async main to avoid top-level await issues
      async function main() {
        await fs.mkdir(UPLOADS_DIR, { recursive: true });

        // open sqlite db (using sqlite wrapper for promises)
        const db = await open({ filename: DB_FILE, driver: sqlite3.Database });
        await db.exec(`
          CREATE TABLE IF NOT EXISTS videos (
            id TEXT PRIMARY KEY,
            title TEXT,
            description TEXT,
            filename TEXT,
            url TEXT,
            createdAt TEXT
          )
        `);

        // GET videos -> read from DB
        app.get("/videos", async (req, res) => {
          try {
            const rows = await db.all("SELECT id, title, description, filename, url, createdAt FROM videos ORDER BY createdAt DESC");
            res.json(rows);
          } catch (err) {
            console.error("GET /videos error", err);
            res.status(500).json([]);
          }
        });

        // POST upload -> store file and insert metadata into DB
        app.post("/upload", upload.single("video"), async (req, res) => {
          try {
            const file = req.file;
            if (!file) return res.status(400).json({ error: "No file uploaded" });

            const { title = "", description = "" } = req.body || {};
            const id = Date.now().toString();
            const filename = path.basename(file.path);
            const url = `/uploads/${filename}`;
            const createdAt = new Date().toISOString();

            await db.run(
              `INSERT INTO videos (id, title, description, filename, url, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
              id,
              title,
              description,
              filename,
              url,
              createdAt
            );

            res.json({ id, title, description, filename, url, createdAt });
          } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Failed to save upload" });
          }
        });

        app.listen(PORT, () => {
          console.log(`Upload server running on http://localhost:${PORT}`);
        });
      }

      main().catch((err) => {
        console.error("Server init failed", err);
        process.exit(1);
      });
