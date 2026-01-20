# Project Status: Tagor-v2 Development

**Date:** January 3, 2026

## Summary of Session

We started by addressing an "Unexpected token <" error in the frontend, which was caused by the backend returning HTML (404/500 pages) instead of JSON. We then moved to investigating why the attendance list was empty in the Teacher Dashboard.

## Key Issues Addressed

1. **HTML Response Error**:
   - **Fix**: Updated `server/src/app.js` to force JSON responses for 404 (Not Found) and 500 (Server Error) statuses. This prevents the frontend JSON parser from crashing on HTML.
2. **Empty Attendance List**:
   - **Investigation**: Verified that the database *does* contain attendance records linked to students and sessions.
   - **Findings**: The backend logic in `attendance.controller.js` appears correct. However, we encountered connectivity issues where the server claimed to start but the port was unreachable (`ECONNREFUSED`).

## Edits Made

### Backend (`server/`)

- **`src/app.js`**: Added global error handling middleware to return JSON instead of HTML.
- **`src/controllers/attendance.controller.js`**: Added console logs to `getSessionAttendance` to trace data retrieval.
- **`src/server.js`**:
  - Modified port configuration (tried 5001, 5002, 5003, and finally 3000).
  - Added error event listener to the server instance.
- **Debug Scripts Created**:
  - `src/test_controller_logic.js`: Verifies Sequelize queries work directly.
  - `src/test_frontend_poll.js`: Simulates the frontend API calls to test connectivity.
  - `src/list_all_records.js`, `src/debug_all_sessions.js`, `src/fix_sessions.js`: Utilities to inspect DB state.

### Frontend (`client/`)

- **`src/config.js`**: Updated `API_BASE_URL` to match the server's port changes.

## Current State & Next Steps

- **Current Status**: The server is configured to run on port **3000**. The database has valid data.
- **Critical Issue**: The server process seems to exit or fail to bind to the port immediately after starting, causing `ECONNREFUSED` errors when trying to connect. `netstat` shows no active listener on the configured port.
- **Next Steps**:
  1. Debug the server startup process to find why it's not staying alive (check for silent crashes or port conflicts).
  2. Once the server is stable, verify the `test_frontend_poll.js` script passes.
  3. Confirm the Frontend Dashboard correctly displays the attendance list.
