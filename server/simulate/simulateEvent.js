import axios from "axios";
import { dummy_data } from "./dummyData.js"; 

let stationIndex = 0;
let workerIndex = 0;

function getNextEvent() {
  const station = dummy_data[stationIndex];
  const worker = station.workers[workerIndex];

  const event = {
    timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
    worker_id: worker.worker_id,
    station_id: station.station_id,
    event_type: worker.event_type,
    confidence: worker.confidence,
    count: worker.count
  };

  // Move to next worker
  workerIndex++;
  if (workerIndex >= station.workers.length) {
    workerIndex = 0;
    stationIndex++;
    if (stationIndex >= dummy_data.length) {
      stationIndex = 0; // loop back to start
    }
  }

  return event;
}

// Send event every 5 seconds
setInterval(async () => {
  try {
    const event = getNextEvent();
    await axios.post("http://localhost:5000/events", event);
    console.log("Event sent:", event);
  } catch (err) {
    console.error("Failed to send event:", err.message);
  }
}, 5000);
