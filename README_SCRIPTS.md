# Tagor-v2 System Control Scripts

## Available Scripts

| Script | Purpose | When to Use |
|--------|---------|-------------|
| **start_tagor.bat** | 🚀 Start entire system | Every time you want to run Tagor |
| **stop_tagor.bat** | 🛑 Stop all servers | When you're done working |
| **reset_passwords.bat** | 🔑 Reset all passwords | If you forgot credentials |
| **check_status.bat** | ✅ Check system status | To verify everything is running |
| **reset_system.bat** | 🔄 Complete system reset | If things are not working |

## Daily Workflow

### Starting Your Day
```
1. Double-click: start_tagor.bat
2. Wait for browser to open
3. Login and start working
```

### Ending Your Day
```
1. Close browser
2. Close "Tagor Backend" window
3. Close "Tagor Frontend" window
   OR
   Run stop_tagor.bat
```

### If Something Goes Wrong
```
1. Run: reset_system.bat
2. Run: start_tagor.bat
3. Everything should work now
```

## Network Changes

**If you change WiFi networks:**
1. Just run `start_tagor.bat` again
2. It will automatically detect and update the new IP
3. For mobile app: You'll need to rebuild after IP changes

## Default Credentials

After running `reset_passwords.bat`:

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Teacher | teacher1 | teacher1123 |
| Student | student1 | student1123 |
| Student | 2314110757 | 2314110757 |
| Student | manthan | manthan123 |

## Access URLs

- **Web App**: http://localhost:5173
- **API**: http://localhost:5001
- **Mobile**: Use IP shown at startup (e.g., http://192.168.1.25:5001)
