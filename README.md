# Factory Dashboard - Implementation Guide

## Setup Guide
- You must have docker installed.
- Clone the repository(git clone https://github.com/Prema63/Productivity_Dashboard.git).
- Navigate to root directory of the repository.
- Build docker images( docker compose up --build).
- Run the application(docker compose up).

## Overview
This comprehensive dashboard includes multiple filtering capabilities and metrics at three levels:
- **Worker-level**: Individual worker productivity metrics
- **Workstation-level**: Aggregated metrics per station
- **Factory-level**: Overall factory performance

## Features Added

### 1. Multi-Level Filtering System

#### Station Filter
- Select from 6 workstations (S1-S6)
- Workers are permanently assigned to stations
- Automatically updates all metrics when station changes

#### Worker Filter
- Dropdown selector showing all workers at the selected station
- Option to view "All Workers" or a specific individual worker
- Dynamically updates based on selected station

#### Time Period Filter
- **All Time**: No date filtering (historical data)
- **Today**: Shows data from start of current day
- **This Week**: Shows data from Monday of current week
- **This Month**: Shows data from 1st of current month

### 2. Filter Combinations
All filters work together:
- Select Station S2 + Worker w8 + Today = Shows only w8's performance today
- Select Station S1 + All Workers + This Week = Shows all S1 workers this week
- Select Station S4 + Worker w22 + This Month = Shows w22's monthly stats

### 3. Visual Filter Indicators
- Active filter badges display current selections
- Filter cards have distinct colors and icons
- Real-time updates when filters change

## Files to Update

### 1. Frontend Component (`WorkerTable.jsx`)

- Added comprehensive filter UI section
- Three separate filter controls (Station, Worker, Time Period)
- Dynamic worker dropdown based on selected station
- Time period labels on all metric sections
- Active filter badges showing current selections
- Automatic data refresh when filters change

### 2. Dummy Data Generator
Dummy Data is generated through `genrateDummyData.js` 

## API Endpoints with Filtering

### Test All Filter Combinations
1. Start your backend server
2. Open the frontend
3. Test each filter:
   - Station selector (S1-S6)
   - Worker dropdown (All Workers + individual workers)
   - Time period selector (All Time, Today, This Week, This Month)
4. Verify metrics update correctly
5. Test filter combinations

## Filter Behavior

### Station Filter
- **Action**: Click station button
- **Effect**: 
  - Updates worker dropdown with station's workers
  - Resets worker filter to "All Workers"
  - Fetches station metrics for new station
  - Updates worker table

### Worker Filter
- **Action**: Select from dropdown
- **Effect**: 
  - Filters table to show only selected worker
  - All metric calculations apply to that worker only
  - Station and time period filters still apply

### Time Period Filter
- **Action**: Select from dropdown
- **Effect**: 
  - Triggers API calls with period parameter
  - Updates all three metric levels (factory, station, worker)
  - Date range applied on backend via SQL WHERE clause
  - Badge updates to show selected period


## Example Use Cases

### Use Case 1: Monitor Specific Worker Today
1. Select Station: S3
2. Select Worker: w15
3. Select Period: Today
4. **Result**: See w15's performance metrics for today only

### Use Case 2: Compare All Workers This Week
1. Select Station: S2
2. Select Worker: All Workers
3. Select Period: This Week
4. **Result**: Table shows all 6 workers from S2 with weekly stats

### Use Case 3: Monthly Station Performance
1. Select Station: S4
2. Select Worker: All Workers
3. Select Period: This Month
4. **Result**: Station S4 metrics card shows monthly aggregates

### Use Case 4: Historical Analysis
1. Select Station: S1
2. Select Worker: All Workers
3. Select Period: All Time
4. **Result**: Complete historical data for station S1

### API Call Optimization
- Filters trigger new API calls only when changed
- All three endpoints called when time period changes
- Station change triggers station metrics only
- Worker filter is client-side

### Frontend Rendering
- React state updates trigger minimal re-renders
- Table uses memo for performance on large datasets

## Future Enhancements
Consider adding:
- **Custom Date Range**: Allow users to pick specific start/end dates
- **Date Comparison**: Compare current week vs last week
- **Export with Filters**: Download CSV/PDF with current filter state
- **Filter Presets**: Save favorite filter combinations
- **URL Parameters**: Shareable links with filter state
- **Real-time Filter Updates**: Auto-refresh with current filters
- **Multi-Station Selection**: Compare multiple stations side-by-side
- **Advanced Analytics**: Trends, forecasts, anomaly detection

## System Architecture
1. Edge → Backend → Dashboard Architecture
The system follows a three-tier architecture:
[Edge Devices] → [Backend Server] → [Dashboard Frontend]
    (Cameras)      (Node.js/Express)    (React)
Edge Layer:

-Multiple cameras (5 to 100+ cameras)
-Real-time event detection
-Processes video streams locally
-Sends events to backend via network

-Backend Layer:
-Receives events from edge devices
-Stores events in database
-Processes and aggregates metrics
-Broadcasts real-time updates via WebSocket
-Serves REST API endpoints

-Dashboard Layer:
-React-based web application
-Real-time data visualization
-WebSocket connection for live updates
-Interactive filtering and data exploration

2. How We Handle Edge Challenges
Intermittent Connectivity
Problem: Edge devices may lose network connection temporarily.
Solution:
Local buffering: Edge devices queue events during disconnection
Retry mechanism: Automatic reconnection attempts with exponential backoff
Event persistence: Events stored locally until successfully transmitted
Timestamp preservation: Original event timestamps maintained for accurate reporting

3. Duplicate Events
Problem: Network retries may cause the same event to be sent multiple times.
Solution:
Unique event IDs: Each event has a UUID generated at the edge
Deduplication at backend: Database constraint or application logic checks
Idempotent inserts: Use INSERT IGNORE or ON DUPLICATE KEY UPDATE

4. Out-of-Order Timestamps
Problem: Events may arrive at backend in different order than they occurred.
Solution:
Server-side sorting: Backend sorts events by timestamp before processing
Windowed aggregation: Use time windows for metric calculations
Late event handling: Accept events within a time window (e.g., 1 hour late)
Recomputation: Metrics recalculated when late events arrive

5. How This Scales
From 5 Cameras → 100+ Cameras → Multi-Site
Phase 1: Small Deployment (5 Cameras)
Architecture:
- Single backend server
- Single database instance
- Direct WebSocket connections
- All cameras connect to one server

Capacity:
- Handle ~5,000 events/minute
- Support 100 concurrent dashboard users
- Store 30 days of historical data
Phase 2: Medium Deployment (100+ Cameras)
Architecture:
- Load-balanced backend servers (3-5 instances)
- Database with read replicas
- Redis for WebSocket pub/sub
- Message queue (RabbitMQ/Kafka) for event ingestion

Components:
[Cameras] → [Load Balancer] → [Backend Cluster]
                                      ↓
                              [Message Queue]
                                      ↓
                          [Event Processor Workers]
                                      ↓
                        [Primary DB] ← [Read Replicas]
                                      ↓
                                [Redis Pub/Sub]
                                      ↓
                              [WebSocket Servers]

Capacity:
- Handle ~100,000 events/minute
- Support 1,000 concurrent dashboard users
- Store 90 days of historical data
- Horizontal scaling of backend servers
Phase 3: Multi-Site Deployment (1000+ Cameras, Multiple Factories)
Architecture:
- Regional backend clusters
- Distributed database (sharded by site_id)
- Centralized data warehouse for cross-site analytics
- Site-specific dashboards + global dashboard
- CDN for dashboard assets

Components:
                    [Global Load Balancer]
                            |
        ┌───────────────────┼───────────────────┐
        ↓                   ↓                   ↓
  [Site A Cluster]   [Site B Cluster]   [Site C Cluster]
        ↓                   ↓                   ↓
  [Site A DB]        [Site B DB]        [Site C DB]
        └───────────────────┼───────────────────┘
                            ↓
                    [Data Warehouse]
                    (PostgreSQL/BigQuery)
                            ↓
                  [Analytics Dashboard]

Site Cluster Components (Each Site):
- 5-10 Backend servers
- 2-4 Event processor workers
- 1 Primary DB + 2 Read replicas
- Redis cluster for caching
- Kafka for event streaming

Capacity (Per Site):
- Handle ~500,000 events/minute
- Support 5,000 concurrent dashboard users
- Store 1 year of historical data locally
- Unlimited historical data in warehouse

Global Capacity:
- 1,500,000+ events/minute across all sites
- 15,000+ concurrent users
- Cross-site analytics and comparison
- Multi-tenant access control
