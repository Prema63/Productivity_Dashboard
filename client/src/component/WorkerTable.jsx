import React, { useEffect, useState } from "react";
import axios from "axios";

export default function WorkerTable() {
  const [data, setData] = useState([]);
  const API_URL = "http://localhost:8000/api/matrics/"; // backend endpoint
  const intervalTime = 2000; // refresh every 2 seconds

  const fetchMetrics = async () => {
    try {
      const response = await axios.get(API_URL);
      setData(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch metrics:", err.message);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, intervalTime);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Worker Productivity</h2>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2">Worker</th>
            <th className="p-2">Working Time</th>
            <th className="p-2">Idle Time</th>
            <th className="p-2">Units Produced</th>
          </tr>
        </thead>
        <tbody>
          {data.map((w) => (
            <tr key={w.worker_id} className="border">
              <td className="p-2">{w.worker_id}</td>
              <td className="p-2">{w.working_time}</td>
              <td className="p-2">{w.idle_time}</td>
              <td className="p-2">{w.units_produced}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
