
# 🚛 Flipr Logistics - Intelligent Fleet Management System

**Flipr Logistics** is a full-stack automated supply chain platform designed to bridge the gap between Warehouse Managers and Fleet Dealers. It features a real-time "Watchdog" engine that automates trip scheduling, conflict detection, and status transitions without manual intervention.

---

## 🌐 Live Demo
**Try the App here:** 👉 **[CLICK TO OPEN APP](https://flipr-hackathon-aihd0fcq9-aryans-projects-d431b50f.vercel.app/)**

![Status](https://img.shields.io/badge/Status-Deployed-success)
![Stack](https://img.shields.io/badge/Tech-Go%20%7C%20React%20%7C%20MongoDB-blue)

## 🚀 Features

### 🏭 For Warehouse Managers
* **Smart Routing Engine:** Calculates precise distances and estimated costs using OSRM logic.
* **Heuristic Fleet Optimization:** Recommends the perfect truck using a **Weighted Scoring Algorithm** (25% Utilization, 25% Cost, 25% Speed, 25% Eco-Friendliness).
* **Visual Analytics:** Real-time dashboard tracking fleet utilization, total shipments, and optimization success rates.

### 🚚 For Fleet Dealers
* **Automated "Watchdog" Scheduler:** A background Go routine that acts as an autopilot:
    * `APPROVED` ➝ `IN_TRANSIT` (Triggers automatically at Start Time)
    * `IN_TRANSIT` ➝ `DELIVERED` (Triggers automatically when Deadline is met)
* **Conflict Prevention:** Intelligent overlap detection prevents double-booking trucks for intersecting time slots.
* **Fleet Control:** Digital garage to add/remove trucks and monitor live availability statuses (Busy/Available).

---

## 🛠️ Tech Stack & Deployment

* **Frontend:** React.js + Vite (Deployed on **Vercel**)
* **Backend:** Go (Golang) + Gin Gonic (Deployed on **Render**)
* **Database:** MongoDB Atlas (Cloud)
* **Auth:** JSON Web Tokens (JWT)

---

## 🏃 Run Locally (Optional)

If you want to run the code on your own machine instead of the live link, follow these steps.

### Prerequisites
* [Go](https://go.dev/) (v1.19+)
* [Node.js](https://nodejs.org/) (v16+)
* [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or use Atlas URI)

### 1. Setup Backend
```bash
git clone [https://github.com/your-repo/flipr-logistics.git](https://github.com/your-repo/flipr-logistics.git)
cd flipr-logistics

go mod tidy               # Install Go dependencies
go run cmd/api/main.go    # Start Server (http://localhost:8080)

```

### 2. Setup Frontend

Open a new terminal:

bash
cd web
npm install               # Install Node dependencies
npm run dev               # Start Client (http://localhost:5173)

## 💻 Usage Guide

1. **Login as Warehouse Manager:**
* Search for a route (e.g., Delhi to Mumbai).
* View optimized truck recommendations and book a vehicle.


2. **Login as Dealer:**
* Approve incoming booking requests in the "Order Inbox".
* Monitor your fleet's status in the "Garage".


3. **Real-Time Updates:**
* The "Watchdog" service automatically updates trip statuses.
* Watch the dashboard to see trucks go from `Available` ➝ `Busy` ➝ `Available` automatically.


## 📂 Project Structure
``
├── cmd/api/main.go           # 🚀 Entry Point & Watchdog Scheduler
├── internal/
│   ├── domain/               # 📦 Data Models (Truck, Booking, User)
│   ├── service/              # 🧠 Core Logic (Optimizer, Pricing)
│   ├── repository/           # 🗄️ Database Queries
│   └── handler/              # 🎮 API Controllers
├── web/                      # 🎨 React Frontend
│   ├── src/components/       # UI Components
│   └── src/api.js            # API Connection (Auto-detects Cloud/Local)
└── go.mod                    # Backend Dependencies
``

## 🛡️ License

Developed for the Flipr Hackathon.
