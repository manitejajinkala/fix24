# Fix24 — 24-Hour Hyperlocal Civic Issue Redressal Platform 🚀🏛️

A full-stack MERN civic-tech web application engineered to log, dispatch, track, and resolve municipal problems (potholes, streetlights, garbage overflow, water leakages) under a strict **24-Hour Service Level Agreement (SLA)**.

---

## 🌟 Key Features

### 1. 👤 Citizen Portal
- **Geolocated Issue Reporting**: Auto GPS capture or manual pin-drop on OpenStreetMap with camera photo upload.
- **24-Hour SLA Timer**: Live ticking countdown timer badge (Green 🟢 ➔ Amber 🟡 ➔ Red/Pulsing 🔴).
- **Interactive Map & Grid**: Explore all city complaints with category filters and neighborhood maps.
- **Community Upvotes**: Upvote existing neighborhood problems ("I have this issue too") to boost urgency without duplicate spam.
- **Resolution Quality Verification**: Interactive **Before vs. After Photo Slider** to verify repairs, provide a 1–5 star rating, or request rework.

### 2. 👷 Field Worker Mobile Portal
- **Urgency Task Queue**: Tasks sorted by least remaining SLA time first.
- **On-Site Status Progression**: Transition issues from `ASSIGNED` ➔ `IN_PROGRESS`.
- **Proof of Work Upload**: Capture "After" resolution photo and notes to stop the SLA clock.

### 3. 🏛️ Municipal Admin Command Center
- **Live SLA Operations**: Real-time KPI counters (SLA Compliance %, active issues, critical breaches).
- **One-Click Dispatch & Triage**: Match complaints with available field workers by department (Roads, Sanitation, Electricity, Water).
- **Ward Geospatial Heatmap**: High-density cluster analysis to identify infrastructure hot spots.
- **Manual SLA Trigger Button**: Simulate background cron jobs on-demand during live demos.

### 4. ⏱️ Automated 24-Hour SLA Engine
- Background cron worker automatically detects complaints exceeding 24 hours, escalating their status to `ESCALATED` and marking priority as `CRITICAL`.

---

## 🛠️ Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, React-Leaflet / OpenStreetMap, Lucide Icons, Canvas-Confetti, Axios.
- **Backend**: Node.js, Express.js, JWT Authentication, Multer file upload, `node-cron` SLA escalation engine.
- **Database**: MongoDB & Mongoose (with automated memory fallback for zero-barrier local preview).

---

## 🚀 Getting Started

### 1. Start Backend Server (Port 5000)
```bash
cd backend
npm install
node src/server.js
```

### 2. Start Frontend Dev Server (Port 3000)
```bash
cd frontend
npm install
npm run dev
```

Open your browser at **`http://localhost:3000`**.

---

## 🎭 1-Click Demo Switcher
Use the top black bar in the UI to instantly switch personas:
1. **👤 Citizen (Priya)**: Log new issues, upvote neighbors, verify before/after fixes.
2. **🛣️ Roads Worker (Ramesh)**: Fix potholes & drain slabs on 100ft road.
3. **🧹 Sanitation Worker (Suresh)**: Clear commercial garbage dumps.
4. **⚡ Electric Worker (Vikram)**: Repair blacked-out streetlights & traffic signals.
5. **🏛️ Municipal Admin (Dr. Meenakshi)**: View command KPIs, assign workers, and inspect heatmaps.
