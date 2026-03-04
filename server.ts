import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("dmv.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    duration INTEGER NOT NULL, -- in minutes
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    appointment_date TEXT NOT NULL, -- YYYY-MM-DD
    appointment_time TEXT NOT NULL, -- HH:mm
    status TEXT DEFAULT 'scheduled',
    FOREIGN KEY (service_id) REFERENCES services (id)
  );
`);

// Seed services if empty
const serviceCount = db.prepare("SELECT COUNT(*) as count FROM services").get() as { count: number };
if (serviceCount.count === 0) {
  const insert = db.prepare("INSERT INTO services (name, duration, description) VALUES (?, ?, ?)");
  insert.run("Driver's License Renewal", 30, "Renew your standard or REAL ID driver's license.");
  insert.run("Vehicle Registration", 20, "New vehicle registration or title transfer.");
  insert.run("Written Knowledge Test", 45, "Take the written exam for your learner's permit or license.");
  insert.run("Road Skills Test", 60, "Behind-the-wheel driving examination.");
  insert.run("ID Card Application", 15, "Apply for a new state identification card.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/services", (req, res) => {
    const services = db.prepare("SELECT * FROM services").all();
    res.json(services);
  });

  app.get("/api/slots", (req, res) => {
    const { date, serviceId } = req.query;
    if (!date || !serviceId) {
      return res.status(400).json({ error: "Date and serviceId are required" });
    }

    const service = db.prepare("SELECT * FROM services WHERE id = ?").get(serviceId) as any;
    if (!service) return res.status(404).json({ error: "Service not found" });

    // Simple slot logic: 8 AM to 5 PM, every 30 mins or based on duration
    const slots = [];
    const startHour = 8;
    const endHour = 17;
    
    // Get existing appointments for this date
    const existing = db.prepare("SELECT appointment_time FROM appointments WHERE appointment_date = ? AND status != 'cancelled'").all(date) as any[];
    const takenTimes = new Set(existing.map(a => a.appointment_time));

    for (let hour = startHour; hour < endHour; hour++) {
      for (let min of [0, 30]) {
        const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        if (!takenTimes.has(time)) {
          slots.push(time);
        }
      }
    }

    res.json(slots);
  });

  app.post("/api/appointments", (req, res) => {
    const { serviceId, name, email, date, time } = req.body;
    
    if (!serviceId || !name || !email || !date || !time) {
      return res.status(400).json({ error: "All fields are required" });
    }

    try {
      const info = db.prepare(`
        INSERT INTO appointments (service_id, customer_name, customer_email, appointment_date, appointment_time)
        VALUES (?, ?, ?, ?, ?)
      `).run(serviceId, name, email, date, time);
      
      res.json({ id: info.lastInsertRowid, success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to book appointment" });
    }
  });

  app.get("/api/appointments", (req, res) => {
    const appointments = db.prepare(`
      SELECT a.*, s.name as service_name 
      FROM appointments a 
      JOIN services s ON a.service_id = s.id
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `).all();
    res.json(appointments);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
