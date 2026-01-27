import { db, newDataBase } from "./db.js";


// Worker table
const workersTable = `
CREATE TABLE IF NOT EXISTS workers (
  worker_id VARCHAR(10) PRIMARY KEY,
  name VARCHAR(50),
  station_id VARCHAR(5),
  FOREIGN KEY (station_id) REFERENCES workstations(station_id)
);
`;


// Workstations table
const workstationsTable = `
CREATE TABLE IF NOT EXISTS workstations (
  station_id VARCHAR(5) PRIMARY KEY,
  name VARCHAR(50)
);
`;


// Events table
const eventsTable = `
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  timestamp DATETIME,
  worker_id VARCHAR(10),
  station_id VARCHAR(5),
  event_type VARCHAR(20),
  confidence FLOAT,
  count INT,
  FOREIGN KEY (worker_id) REFERENCES workers(worker_id),
  FOREIGN KEY (station_id) REFERENCES workstations(station_id)
);
`;


export const createDataBase = (database) => {
  let query = `create database if not exists ${database};`
  newDataBase.query(query);
  console.log("table is created..")
}


export const createTables = async () => {
  try {

    await db.query(workstationsTable);
    console.log("Workstations table created");

    await db.query(workersTable);
    console.log("Workers table created");

    await db.query(eventsTable);
    console.log("Events table created");

    //insert workers and stations
    await ensureWorkersAndStations();

  } catch (err) {
    console.error("Error while creating tables:", err.message);
    throw err;
  }
};


// insert 
export const insertStation = async (station_id, name) => {
  const query = `
    INSERT INTO workstations (station_id, name)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE name = VALUES(name)
  `;
  return db.query(query, [station_id, name]);
};


export const insertWorker = async (worker_id, name, station_id) => {
  const query = `
    INSERT INTO workers (worker_id, name, station_id)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE name = VALUES(name), station_id = VALUES(station_id)
  `;
  return db.query(query, [worker_id, name, station_id]);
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



// Auto insert workers and stations
export const ensureWorkersAndStations = async () => {
  try {
    const stations = [
      { station_id: "S1", name: "Station 1" },
      { station_id: "S2", name: "Station 2" },
      { station_id: "S3", name: "Station 3" },
      { station_id: "S4", name: "Station 4" },
      { station_id: "S5", name: "Station 5" },
      { station_id: "S6", name: "Station 6" }
    ];

    for (const s of stations) {
      await insertStation(s.station_id, s.name);
    }

    let workerCounter = 1;

    // Generate 6 workers per station
    for (const s of stations) {
      for (let i = 1; i <= 6; i++) {
        const worker_id = `W${workerCounter}`;  
        const worker_name = `Worker ${worker_id}`;

        await insertWorker(worker_id, worker_name, s.station_id);

        workerCounter++;
      }
    }

    console.log("Workers & Workstations ensured.");

  } catch (err) {
    console.error("Error ensuring workers/stations:", err);
  }
};

