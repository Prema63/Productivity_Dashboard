import React, { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../lib/lib";
import { Users, Factory, TrendingUp, BarChart3, Calendar, Filter } from "lucide-react";
import { socket } from "../socket";

export default function WorkerTable() {
  const [metrics, setMetrics] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const [selectedStation, setSelectedStation] = useState("S1");
  const [selectedWorker, setSelectedWorker] = useState("all");
  const [timePeriod, setTimePeriod] = useState("all");
  const [stationMetrics, setStationMetrics] = useState(null);
  const [factoryMetrics, setFactoryMetrics] = useState(null);

  const stations = ["S1", "S2", "S3", "S4", "S5", "S6"];
  const timePeriods = [
    { value: "all", label: "All Time" },
    { value: "day", label: "Today" },
    { value: "week", label: "This Week" },
    { value: "month", label: "This Month" },
  ];

  const fetchMetrics = async () => {
    try {
      const params = new URLSearchParams();
      if (timePeriod !== "all") {
        params.append("period", timePeriod);
      }

      const response = await axios.get(`${BASE_URL}api/matrics/?${params}`, {
        withCredentials: true,
      });

      setMetrics(response.data.data || []);
    } catch (err) {
      console.error("Failed:", err.message);
    }
  };

  const fetchStationMetrics = async (stationId) => {
    try {
      const params = new URLSearchParams();
      if (timePeriod !== "all") {
        params.append("period", timePeriod);
      }

      const response = await axios.get(
        `${BASE_URL}api/matrics/station/${stationId}?${params}`,
        {
          withCredentials: true,
        }
      );

      setStationMetrics(response.data.data || null);
    } catch (err) {
      console.error("Failed to fetch station metrics:", err.message);
    }
  };

  const fetchFactoryMetrics = async () => {
    try {
      const params = new URLSearchParams();
      if (timePeriod !== "all") {
        params.append("period", timePeriod);
      }

      const response = await axios.get(`${BASE_URL}api/matrics/factory?${params}`, {
        withCredentials: true,
      });

      setFactoryMetrics(response.data.data || null);
    } catch (err) {
      console.error("Failed to fetch factory metrics:", err.message);
    }
  };

  useEffect(() => {
    fetchMetrics();
    fetchStationMetrics(selectedStation);
    fetchFactoryMetrics();

    socket.connect();

    socket.on("connect", () => {
      console.log("Web socket connected:", socket.id);
    });

    socket.on("event:new", (eventData) => {
      console.log("LIVE EVENT:", eventData);

      setLiveEvents((prev) => [eventData, ...prev]);

      fetchMetrics();
      fetchStationMetrics(selectedStation);
      fetchFactoryMetrics();
    });

    return () => {
      socket.off("connect");
      socket.off("event:new");
      socket.disconnect();
    };
  }, [timePeriod]);

  useEffect(() => {
    fetchStationMetrics(selectedStation);
  }, [selectedStation, timePeriod]);

  //filter by station
  const filteredByStation = metrics.filter(
    (worker) => worker.station_id === selectedStation
  );

  // filter by worker
  const filteredMetrics =
    selectedWorker === "all"
      ? filteredByStation
      : filteredByStation.filter((worker) => worker.worker_id === selectedWorker);

  // list of workers
  const availableWorkers = filteredByStation.map((w) => w.worker_id);

  // worker-level
  const calculateWorkerMetrics = (worker) => {
    const totalActiveTime = worker.working_time || 0;
    const totalIdleTime = worker.idle_time || 0;
    const totalAbsentTime = worker.absent_time || 0;
    const totalTime = totalActiveTime + totalIdleTime + totalAbsentTime;

    const utilizationPercentage =
      totalTime > 0 ? ((totalActiveTime / totalTime) * 100).toFixed(1) : 0;

    const unitsProduced = worker.units_produced || 0;
    const unitsPerHour =
      totalActiveTime > 0
        ? ((unitsProduced / totalActiveTime) * 3600).toFixed(1)
        : 0;

    return {
      totalActiveTime,
      totalIdleTime,
      utilizationPercentage,
      unitsProduced,
      unitsPerHour,
    };
  };

  // Format time 
  const getTimePeriodLabel = () => {
    const period = timePeriods.find((p) => p.value === timePeriod);
    return period ? period.label : "All Time";
  };

  return (
    <div className="min-h-screen p-6 bg-slate-50">
      <h1 className="text-3xl mx-auto items-center font-bold mb-6">
        Factory Dashboard
      </h1>

      <div className="max-w-7xl mx-auto items-center">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-3 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                Worker Productivity
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Real-time metrics updating with live events
              </p>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-slate-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-violet-500 p-2 rounded-lg">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">Filters</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Station Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Workstation
              </label>
              <div className="flex gap-2 flex-wrap">
                {stations.map((station) => (
                  <button
                    key={station}
                    onClick={() => {
                      setSelectedStation(station);
                      setSelectedWorker("all"); // Reset worker filter when station changes
                    }}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                      selectedStation === station
                        ? "bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-105"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {station}
                  </button>
                ))}
              </div>
            </div>

            {/* Worker Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Worker
              </label>
              <select
                value={selectedWorker}
                onChange={(e) => setSelectedWorker(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="all">All Workers</option>
                {availableWorkers.map((workerId) => (
                  <option key={workerId} value={workerId}>
                    {workerId}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Period Selector */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Time Period
              </label>
              <select
                value={timePeriod}
                onChange={(e) => setTimePeriod(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              >
                {timePeriods.map((period) => (
                  <option key={period.value} value={period.value}>
                    {period.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Station: {selectedStation}
            </span>
            {selectedWorker !== "all" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Worker: {selectedWorker}
              </span>
            )}
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-violet-100 text-violet-800">
              Period: {getTimePeriodLabel()}
            </span>
          </div>
        </div>

        {/* Factory-Level Metrics */}
        {factoryMetrics && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-500 p-3 rounded-xl">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Factory-Level Metrics
                </h3>
                <p className="text-xs text-slate-500">{getTimePeriodLabel()}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                <p className="text-sm text-purple-700 font-medium mb-1">
                  Total Productive Time
                </p>
                <p className="text-2xl font-bold text-purple-900">
                  {factoryMetrics.total_productive_time || 0}
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <p className="text-sm text-blue-700 font-medium mb-1">
                  Total Production Count
                </p>
                <p className="text-2xl font-bold text-blue-900">
                  {factoryMetrics.total_production_count || 0}
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                <p className="text-sm text-green-700 font-medium mb-1">
                  Avg Production Rate
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {factoryMetrics.avg_production_rate || 0}/hr
                </p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-700 font-medium mb-1">
                  Avg Utilization
                </p>
                <p className="text-2xl font-bold text-amber-900">
                  {factoryMetrics.avg_utilization || 0}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Workstation-Level Metrics */}
        {stationMetrics && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-500 p-3 rounded-xl">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Workstation {selectedStation} Metrics
                </h3>
                <p className="text-xs text-slate-500">{getTimePeriodLabel()}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                <p className="text-sm text-green-700 font-medium mb-1">
                  Occupancy Time
                </p>
                <p className="text-2xl font-bold text-green-900">
                  {stationMetrics.occupancy_time || 0}
                </p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <p className="text-sm text-blue-700 font-medium mb-1">
                  Utilization %
                </p>
                <p className="text-2xl font-bold text-blue-900">
                  {stationMetrics.utilization_percentage || 0}%
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                <p className="text-sm text-purple-700 font-medium mb-1">
                  Total Units Produced
                </p>
                <p className="text-2xl font-bold text-purple-900">
                  {stationMetrics.total_units_produced || 0}
                </p>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-xl border border-amber-200">
                <p className="text-sm text-amber-700 font-medium mb-1">
                  Throughput Rate
                </p>
                <p className="text-2xl font-bold text-amber-900">
                  {stationMetrics.throughput_rate || 0}/hr
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Table Section - Worker Level */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-slate-100 to-slate-50 p-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500 p-2 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Worker-Level Metrics
                </h3>
                <p className="text-xs text-slate-500">{getTimePeriodLabel()}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200">
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Worker
                  </th>
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Total Active Time
                  </th>
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Total Idle Time
                  </th>
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Utilization %
                  </th>
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Total Units Produced
                  </th>
                  <th className="p-4 text-left text-sm font-semibold text-slate-700">
                    Units per Hour
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredMetrics.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span>Loading worker data...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredMetrics.map((w, index) => {
                    const workerMetrics = calculateWorkerMetrics(w);

                    return (
                      <tr
                        key={w.worker_id}
                        className="hover:bg-slate-50 transition-colors duration-150 group animate-fadeIn"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        {/* Worker */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                              {w.worker_id.replace("w", "")}
                            </div>
                            <span className="font-medium text-slate-800">
                              {w.worker_id}
                            </span>
                          </div>
                        </td>

                        {/* Total Active Time */}
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-slate-700 font-medium">
                              {workerMetrics.totalActiveTime}
                            </span>
                          </div>
                        </td>

                        {/* Total Idle Time */}
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                            <span className="text-slate-700 font-medium">
                              {workerMetrics.totalIdleTime}
                            </span>
                          </div>
                        </td>

                        {/* Utilization % */}
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 max-w-[100px]">
                              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                                  style={{
                                    width: `${Math.min(
                                      workerMetrics.utilizationPercentage,
                                      100
                                    )}%`,
                                  }}
                                ></div>
                              </div>
                            </div>
                            <span className="text-slate-700 font-semibold text-sm">
                              {workerMetrics.utilizationPercentage}%
                            </span>
                          </div>
                        </td>

                        {/* Total Units Produced */}
                        <td className="p-4">
                          <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-200">
                            <span className="text-blue-700 font-semibold">
                              {workerMetrics.unitsProduced}
                            </span>
                          </div>
                        </td>

                        {/* Units per Hour */}
                        <td className="p-4">
                          <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 border border-green-200">
                            <span className="text-green-700 font-semibold">
                              {workerMetrics.unitsPerHour}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out both;
        }
      `}</style>
    </div>
  );
}