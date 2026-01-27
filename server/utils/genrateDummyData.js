const stations = ["S1", "S2", "S3", "S4", "S5", "S6"];

const workers = [];
for (let stationIndex = 0; stationIndex < stations.length; stationIndex++) {
  const station = stations[stationIndex];
  for (let workerNum = 1; workerNum <= 6; workerNum++) {
    const workerId = `w${stationIndex * 6 + workerNum}`;
    workers.push({
      worker_id: workerId,
      station_id: station
    });
  }
}


function getTodayWithTime(hours, minutes, seconds = 0) {
  const d = new Date();
  d.setHours(hours, minutes, seconds, 0);
  return d;
}

function generateDummyEvents({
  startTime = getTodayWithTime(9, 30),
  endTime = getTodayWithTime(18, 30),
  intervalSec = 10,
}) {
  const eventTypes = ["working", "idle", "absent", "product_count"];

  const start = new Date(startTime);
  const end = new Date(endTime);

  const events = [];

  for (let t = new Date(start); t <= end; t.setSeconds(t.getSeconds() + intervalSec)) {
    workers.forEach((worker) => {
      const event = {
        timestamp: new Date(t).toISOString().slice(0, 19).replace("T", " "),
        worker_id: worker.worker_id,
        station_id: worker.station_id,
        event_type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
        confidence: Number((Math.random() * (1 - 0.7) + 0.7).toFixed(2)),
        count: Math.floor(Math.random() * 5) + 1,
      };

      events.push(event);
    });
  }

  return events;
}
export const data = generateDummyEvents({
  intervalSec: 10,
});
