import { db } from "../database/db.js";
import { io } from "../app.js";
import { data as dummyEvents } from "../utils/genrateDummyData.js";

async function insertAndEmit(event) {
  const sql = `
    INSERT INTO events (timestamp, worker_id, station_id, event_type, confidence, count)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  await db.query(sql, [
    event.timestamp,
    event.worker_id,
    event.station_id,
    event.event_type,
    event.confidence,
    event.count,
  ]);

  io.emit("event:new", event);
}

export const streamDummyEvents = async () => {
  console.log(" Starting dummy event stream...");
  let index = 0;

  const interval = setInterval(async () => {
    if (index >= dummyEvents.length) {
      clearInterval(interval);
      console.log("Dummy streaming completed.");
      return;
    }

    const event = dummyEvents[index];

    try {
      console.log("inserting dummy event")
      console.log(event)
      await insertAndEmit(event);
      console.log(" Emit:", event.worker_id, event.event_type, event.timestamp);
    } catch (err) {
      console.error(" Error streaming event:", err.message);

      setTimeout(() => {
        console.log("10 seconds completed!");
      }, 10000);

    }

    index++;
  }, 2000); 
};
