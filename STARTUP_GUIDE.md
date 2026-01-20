# Tagor System - Quick Start Guide

## Batch Files Created

### 🚀 start_tagor.bat
**Main startup script** - Run this to start the entire system.

**What it does:**
- Stops any running Node processes
- Detects your current IP address
- Updates frontend config automatically
- Starts backend server (Port 5001)
- Starts frontend server (Port 5173)
- Opens browser automatically

**Usage:**
```
Double-click: start_tagor.bat
```

---

### 🛑 stop_tagor.bat
Stops all Node.js processes (backend and frontend servers).

**Usage:**
```
Double-click: stop_tagor.bat
```

---

### 🔑 reset_passwords.bat
Resets all user passwords to default values.

**Default Credentials:**
- Admin: `admin` / `admin123`
- Teacher: `teacher1` / `teacher1123`
- Student 1: `student1` / `student1123`
- Student 2: `2314110757` / `2314110757`
- Student 3: `manthan` / `manthan123`

**Usage:**
```
Double-click: reset_passwords.bat
```

---

### ✅ check_status.bat
Checks if backend, frontend, and database are running.

**Usage:**
```
Double-click: check_status.bat
```

---

## Quick Start Instructions

1. **Start System**: Double-click `start_tagor.bat`
2. **Wait 5-10 seconds** for servers to start
3. **Access Application**:
   - Web: http://localhost:5173
   - Mobile: Use the IP shown in the startup window

4. **To Stop**: Close the "Tagor Backend" and "Tagor Frontend" windows, or run `stop_tagor.bat`

---

## Troubleshooting

**Problem: Servers won't start**
- Run `stop_tagor.bat` first
- Then run `start_tagor.bat` again

**Problem: Can't login**
- Run `reset_passwords.bat`
- Use default credentials

**Problem: Network error on mobile**
- Run `start_tagor.bat` again (it updates IP automatically)
- Rebuild Android app with updated IP

**Problem: Check if everything is working**
- Run `check_status.bat`

---

## Access Points

**Web Application:**
- http://localhost:5173

**API Endpoints:**
- http://localhost:5001

**Mobile/IoT:**
- Use your current IP address (shown at startup)
- Update ESP32 firmware with the IP
- Rebuild Android app after IP changes
