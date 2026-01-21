import { db } from "../database/db.js";

export const getMetrics = async (req, res) => {
  try {
    const sql = `
      SELECT 
        worker_id,

        SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) AS working_time,
        SUM(CASE WHEN event_type = 'idle' THEN 1 ELSE 0 END) AS idle_time,
        SUM(CASE WHEN event_type = 'absent' THEN 1 ELSE 0 END) AS absent_time,

        SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) AS units_produced,

        COUNT(*) AS total_events
      FROM events
      GROUP BY worker_id
      ORDER BY worker_id;
    `;

    const [rows] = await db.query(sql);

    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (err) {
    console.error("Metrics error:", err.message);
    res.status(500).json({
      success: false,
      error: "Failed to fetch metrics"
    });
  }
};
