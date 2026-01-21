import { insertEvent,insertWorker, insertStation } from "../database/models.js";
import { dummy_data } from "../utils/dummyData.js";

export const simulateEvents = async (req, res) => {
  try {
    for (const station of dummy_data) {
      await insertStation(station.station_id, station.station_name);

      for (const worker of station.workers) {

        await insertWorker(worker.worker_id, worker.worker_name);

        await insertEvent({
          timestamp: new Date(),
          worker_id: worker.worker_id,
          station_id: station.station_id,
          event_type: worker.event_type,
          confidence: worker.confidence,
          count: worker.count
        });
      }
    }

    res.status(200).json({ message: "Events inserted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
