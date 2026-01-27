import { db } from "../database/db.js";

// Helper function based on period
function getDateRange(period) {
  const now = new Date();
  let startDate;

  switch (period) {
    case "day":
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "week":
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when sunday
      startDate = new Date(now.getFullYear(), now.getMonth(), diff);
      startDate.setHours(0, 0, 0, 0);
      break;
    case "month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    default:
      return null; 
  }

  return {
    start: startDate.toISOString().slice(0, 19).replace("T", " "),
    end: now.toISOString().slice(0, 19).replace("T", " "),
  };
}

// worker metrics
export const getMetrics = async (req, res) => {
  try {
    const { period } = req.query;
    const dateRange = getDateRange(period);

    let sql = `
      SELECT 
        worker_id,
        station_id,

        SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) AS working_time,
        SUM(CASE WHEN event_type = 'idle' THEN 1 ELSE 0 END) AS idle_time,
        SUM(CASE WHEN event_type = 'absent' THEN 1 ELSE 0 END) AS absent_time,

        SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) AS units_produced,

        COUNT(*) AS total_events
      FROM events
    `;

    const params = [];

    if (dateRange) {
      sql += ` WHERE timestamp >= ? AND timestamp <= ?`;
      params.push(dateRange.start, dateRange.end);
    }

    sql += `
      GROUP BY worker_id, station_id
      ORDER BY station_id, worker_id;
    `;

    const [rows] = await db.query(sql, params);

    res.status(200).json({
      success: true,
      data: rows,
      period: period || "all",
      dateRange: dateRange || null,
    });
  } catch (err) {
    console.error("Metrics error:", err.message);
    res.status(500).json({
      success: false,
      error: "Failed to fetch metrics",
    });
  }
};

// workstation metrics
export const getStationMetrics = async (req, res) => {
  try {
    const { stationId } = req.params;
    const { period } = req.query;
    const dateRange = getDateRange(period);

    let sql = `
      SELECT 
        station_id,
        
        -- Occupancy time (total working time)
        SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) AS occupancy_time,
        
        -- Total time (working + idle + absent)
        COUNT(*) AS total_time,
        
        -- Utilization percentage
        ROUND(
          (SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) * 100.0) / 
          COUNT(*), 
          1
        ) AS utilization_percentage,
        
        -- Total units produced
        SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) AS total_units_produced,
        
        -- Throughput rate (units per hour)
        ROUND(
          (SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) * 3600.0) /
          NULLIF(SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END), 0),
          1
        ) AS throughput_rate
        
      FROM events
      WHERE station_id = ?
    `;

    const params = [stationId];

    if (dateRange) {
      sql += ` AND timestamp >= ? AND timestamp <= ?`;
      params.push(dateRange.start, dateRange.end);
    }

    sql += ` GROUP BY station_id;`;

    const [rows] = await db.query(sql, params);

    res.status(200).json({
      success: true,
      data: rows.length > 0 ? rows[0] : null,
      period: period || "all",
      dateRange: dateRange || null,
    });
  } catch (err) {
    console.error("Station metrics error:", err.message);
    res.status(500).json({
      success: false,
      error: "Failed to fetch station metrics",
    });
  }
};

// factory metrics
export const getFactoryMetrics = async (req, res) => {
  try {
    const { period } = req.query;
    const dateRange = getDateRange(period);

    let sql = `
      SELECT 
        -- Total productive time (total working time across all workers)
        SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) AS total_productive_time,
        
        -- Total production count
        SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) AS total_production_count,
        
        -- Average production rate across workers/workstations (units per hour)
        ROUND(
          (SUM(CASE WHEN event_type = 'product_count' THEN count ELSE 0 END) * 3600.0) /
          NULLIF(SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END), 0),
          1
        ) AS avg_production_rate,
        
        -- Average utilization across workers
        ROUND(
          (SUM(CASE WHEN event_type = 'working' THEN 1 ELSE 0 END) * 100.0) / 
          COUNT(*), 
          1
        ) AS avg_utilization
        
      FROM events
    `;

    const params = [];

    if (dateRange) {
      sql += ` WHERE timestamp >= ? AND timestamp <= ?`;
      params.push(dateRange.start, dateRange.end);
    }

    sql += `;`;

    const [rows] = await db.query(sql, params);

    res.status(200).json({
      success: true,
      data: rows.length > 0 ? rows[0] : null,
      period: period || "all",
      dateRange: dateRange || null,
    });
  } catch (err) {
    console.error("Factory metrics error:", err.message);
    res.status(500).json({
      success: false,
      error: "Failed to fetch factory metrics",
    });
  }
};