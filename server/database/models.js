import { db } from "./db.js";


// Worker table
const workersTable = `
CREATE TABLE IF NOT EXISTS workers (
  worker_id VARCHAR(5) PRIMARY KEY,
  name VARCHAR(50)
)`;

// Workstations table
const workstationsTable = `
CREATE TABLE IF NOT EXISTS workstations (
  station_id VARCHAR(5) PRIMARY KEY,
  name VARCHAR(50)
)`;

// Events table
const eventsTable = `
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  timestamp DATETIME,
  worker_id VARCHAR(5),
  station_id VARCHAR(5),
  event_type VARCHAR(20),
  confidence FLOAT,
  count INT,
  FOREIGN KEY (worker_id) REFERENCES workers(worker_id),
  FOREIGN KEY (station_id) REFERENCES workstations(station_id)
)`;



export const createTables = async () => {
  try {
    await db.query(workersTable);
    console.log("Workers table created");

    await db.query(workstationsTable);
    console.log("Workstations table created");

    await db.query(eventsTable);
    console.log("Events table created");
  } catch (err) {
    console.error("Error while creating tables:", err.message);
    throw err;
  }
};




// insert 
export const insertStation = async (station_id, name) => {
  const query =
    "INSERT INTO workstations (station_id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = ?";
  return db.query(query, [station_id, name, name]);
};

export const insertWorker = async (worker_id, name) => {
  const query =
    "INSERT INTO workers (worker_id, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = ?";
  return db.query(query, [worker_id, name, name]);
};

export const insertEvent = async ({
  timestamp,
  worker_id,
  station_id,
  event_type,
  confidence,
  count
}) => {
  const query = `
    INSERT INTO events (timestamp, worker_id, station_id, event_type, confidence, count)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  return db.query(query, [
    timestamp,
    worker_id,
    station_id,
    event_type,
    confidence,
    count
  ]);
};
