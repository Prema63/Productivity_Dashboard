// import axios from "axios";
// import { dummy_data } from "./dummyData.js";

// let stationIndex = 0;
// let workerIndex = 0;

// function getNextEvent() {
//   const station = dummy_data[stationIndex];
//   const worker = station.workers[workerIndex];

//   const event = {
//     timestamp: new Date().toISOString().slice(0, 19).replace("T", " "),
//     worker_id: worker.worker_id,
//     station_id: station.station_id,
//     event_type: worker.event_type,
//     confidence: worker.confidence,
//     count: worker.count
//   };

//   workerIndex++;
//   if (workerIndex >= station.workers.length) {
//     workerIndex = 0;
//     stationIndex++;
//     if (stationIndex >= dummy_data.length) {
//       stationIndex = 0;
//     }
//   }

//   return event;
// }

// setInterval(async () => {
//   try {
//     const event = getNextEvent();
//     const response = await axios.post("http://localhost:8000/api/event/", event, {
//       headers: { "Content-Type": "application/json" }
//     });
//     console.log("Event sent:", response.data);
//   } catch (err) {
//     console.error("Failed to send event:", err.message);
//   }
// }, 1000);






import axios from "axios";
import { dummy_data } from "./dummyData.js";

// Start simulated time (you can change the start date/time)
let simulatedTime = new Date("2026-01-21T08:00:00");

let stationIndex = 0;
let workerIndex = 0;

// Function to get next event from dummy data
function getNextEvent() {
  const station = dummy_data[stationIndex];
  const worker = station.workers[workerIndex];

  const event = {
    timestamp: simulatedTime.toISOString().slice(0, 19).replace("T", " "),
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
      stationIndex = 0; // Loop back to first station
    }
  }

  // Increment simulated time (1–5 seconds randomly for realism)
  const randomSeconds = Math.floor(Math.random() * 5) + 1;
  simulatedTime.setSeconds(simulatedTime.getSeconds() + randomSeconds);

  return event;
}

// Function to send event to backend
async function sendEvent() {
  try {
    const event = getNextEvent();

    const response = await axios.post(
      "http://localhost:8000/api/event/",
      event,
      {
        headers: { "Content-Type": "application/json" }
      }
    );

    console.log(
      `[${event.timestamp}] Event sent: Worker ${event.worker_id}, Station ${event.station_id}, Type: ${event.event_type}`
    );
  } catch (err) {
    console.error("Failed to send event:", err.message);
  }

  // Schedule next event in 1–3 seconds randomly
  const nextInterval = Math.floor(Math.random() * 2000) + 1000;
  setTimeout(sendEvent, nextInterval);
}

// Start sending events
sendEvent();
