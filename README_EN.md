# Ward Quality Control Indicator Real-time Whiteboard Display System

Real-time LCD/raspberry-pi powered whiteboard displaying ward quality control indicators (hand hygiene compliance, pressure ulcer rate, fall incidents, catheter-related infection rates, etc.) with red/yellow/green status indicators, transforming "records" into visible mission control for quality control departments and head nurses.

## Features

- **Red/Yellow/Green Real-time Status**: Core indicators including hand hygiene compliance, pressure ulcer rate, fall incidents, catheter-related infection rates
- **Trend Arrows**: Up↓/Down↑/Stable→, instantly visible trend changes
- **30-Day Mini Trend Chart**: Each indicator card includes a line chart showing recent trends
- **Real-time Alert Popup**: Auto popup when indicators exceed thresholds
- **Department Dropdown**: Filter and view by department, one-click switch to hospital-wide summary
- **TV/Whiteboard Large Font Mode**: Optimized for 1920x1080 resolution, clearly visible from 3-5 meters
- **Fullscreen Mode Support**: F key or button for fullscreen, designed for TV/whiteboard scenarios
- **10-Second Auto Refresh**: Data updates automatically every 10 seconds, no manual intervention needed

## System Architecture

```
Frontend (public/)          Node.js Backend (src/)
┌──────────────┐        ┌─────────────────┐
│ HTML/CSS/JS  │ ←───→  │ Express API     │
│ Indicator Card│  JSON  │ /api/metrics    │
│ Mini Charts   │        │ /api/wards      │
│ Alert Popups  │        │ /api/alerts     │
└──────────────┘        └─────────────────┘
```

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JavaScript (no framework dependencies)
- **Data**: In-memory data storage + mock data generation

## Quick Start

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
# or
npm start
```

Visit http://localhost:3000

### Environment Variables

Copy `.env.example` to `.env` and modify:

```
PORT=3000
REFRESH_INTERVAL=10000
ALERT_THRESHOLD=60000
```

## Deployment

### Raspberry Pi Deployment

```bash
# Clone project on Raspberry Pi
git clone <repo-url>
cd ward-qc-whiteboard
npm install --production
npm start
```

### Docker Deployment (Recommended)

```bash
# One-click start (uses .env configuration)
docker-compose up -d

# View running status
docker-compose ps

# View logs
docker-compose logs -f

# Stop service
docker-compose down
```

**docker-compose Environment Variables**: Copy `.env.example` to `.env`, or set directly:
- `PORT=3000` Service port
- `REFRESH_INTERVAL=10000` Data refresh interval (milliseconds)
- `ALERT_INTERVAL=60000` Alert trigger interval (milliseconds)

### Docker Standalone Build

```bash
docker build -t ward-qc-whiteboard .
docker run -p 3000:3000 ward-qc-whiteboard
```

### Production Deployment (Direct Run)

Suitable for direct deployment on servers (VM, physical machine), recommended using PM2 for process management:

```bash
# Install PM2
npm install -g pm2

# Copy production config
cp .env.production .env

# Start service (production mode)
pm2 start src/index.js --name ward-qc-whiteboard

# Enable startup on boot
pm2 save
pm2 startup

# Common commands
pm2 restart ward-qc-whiteboard   # Restart
pm2 logs ward-qc-whiteboard       # View logs
pm2 stop ward-qc-whiteboard        # Stop
```

**Production Notes**:
- Recommended to use `.env.production` as template, copy to `.env` and modify as needed
- `REFRESH_INTERVAL` in production recommended as `30000` (30 seconds) to reduce unnecessary refresh
- Nginx reverse proxy example if needed:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## API Documentation

| Endpoint | Method | Description |
|------|------|------|
| `/health` | GET | Health check |
| `/api/metrics` | GET | Get all metrics, supports `?dept=XXX` `?status=red` filters |
| `/api/metrics/:id/history` | GET | Get 30-day history of a single metric |
| `/api/wards` | GET | Get department list |
| `/api/alerts` | GET | Get alert list |
| `/api/alerts/:id/acknowledge` | POST | Acknowledge alert |

## Project Structure

```
ward-qc-whiteboard/
├── src/
│   ├── index.js           # Express entry
│   ├── data/              # Data models and mock data
│   ├── routes/            # API routes
│   └── utils/             # Utility functions
├── public/
│   ├── index.html         # Main page
│   ├── css/main.css       # Styles
│   └── js/
│       ├── api.js         # Data fetching
│       └── main.js        # Main logic
├── docs/                  # Docs and screenshots
├── data/                  # Sample data
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

MIT

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
