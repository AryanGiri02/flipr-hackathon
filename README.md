# 🧠 Flipr Logistics Project

Flipr Logistics is a comprehensive logistics management system designed to optimize truck operations, automate booking schedules, and provide real-time fleet analytics. The project aims to bridge the gap between Warehouse Managers and Fleet Dealers with a seamless, full-stack solution. 🚚

## 🌐 Live Demo
**Try the App here:** 👉 [CLICK TO OPEN APP](https://flipr-hackathon-lyart.vercel.app/)

## 🚀 Features

The key features of the Flipr Logistics project include:

* **🚛 Truck Management**: Comprehensive CRUD operations to manage fleet inventory, status, and specifications.
* **📅 Booking Management**: End-to-end booking lifecycle management (Create, Read, Update, Cancel) with conflict detection.
* **🔐 Authentication**: Secure user access with Sign-up/Login functionality using JSON Web Tokens (JWT).
* **🧠 Heuristic Optimization**: Intelligent truck recommendation engine using a **Weighted Scoring Algorithm** (25% Utilization, 25% Cost, 25% Speed, 25% Eco) to select the best vehicle for a shipment.
* **🤖 Watchdog Scheduler**: An automated background service that handles real-time status transitions (`Approved` → `In Transit` → `Delivered`) without manual intervention.
* **⚡ Smart Caching**: Optimization results are cached in-memory to reduce database load and improve response times.

## 🛠️ Tech Stack

The project utilizes the following technologies:

* **Frontend**: React.js, Vite, CSS Modules.
* **Backend**: Go (Golang), Gin Gonic Framework.
* **Database**: MongoDB (NoSQL).
* **Authentication**: JSON Web Tokens (JWT).
* **Architecture**: Modular Monolith (Service-Repository Pattern).

## 📦 Installation

To set up the project locally, follow these steps:

### Prerequisites
* [Go](https://go.dev/) (v1.19 or later)
* [Node.js](https://nodejs.org/) (v16 or later)
* [MongoDB](https://www.mongodb.com/try/download/community) (Running locally on `localhost:27017`)

### Installation Steps

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-repo/flipr-logistics.git](https://github.com/your-repo/flipr-logistics.git)
    ```

2.  **Navigate to the project directory:**
    ```bash
    cd flipr-logistics
    ```

3.  **Setup Backend (Go):**
    ```bash
    go mod tidy                 # Install Go dependencies
    go run cmd/api/main.go      # Start the Backend Server
    ```
    *Server starts at `http://localhost:8080`*

4.  **Setup Frontend (React):**
    Open a new terminal and navigate to the `web` folder:
    ```bash
    cd web
    npm install                 # Install Node dependencies
    npm run dev                 # Start the Frontend Server
    ```
    *App runs at `http://localhost:5173` (Vite Default)*

## 💻 Usage

To use the application:

1.  Open your browser and navigate to `http://localhost:5173`.
2.  **Log in** as a `Warehouse Manager` to search for trucks and create bookings.
3.  **Log in** as a `Dealer` to approve requests and manage your fleet.
4.  Watch the backend terminal to see the **Watchdog** automatically update trip statuses in real-time.

## 📂 Project Structure

```text
.
├── cmd
│   └── api
│       └── main.go           # Application Entry Point
├── internal
│   ├── config
│   │   └── constants.go      # App Configuration & Weights
│   ├── domain                # Data Models (Truck, Booking, User)
│   ├── handler               # HTTP Controllers (Auth, Truck, Booking)
│   ├── repository            # Database Access Layer (MongoDB)
│   └── service
│       ├── optimizer_logic.go # Scoring Algorithm (Heuristic)
│       └── truck_service.go   # Business Logic & Caching
├── web                       # Frontend Application
│   ├── public
│   ├── src
│   │   ├── components        # React Components (FleetResults, Forms)
│   │   ├── data              # Static Data & Distance Matrix
│   │   ├── App.jsx           # Main Frontend Component
│   │   └── main.jsx          # React Entry Point
│   └── vite.config.js        # Vite Configuration
├── go.mod                    # Go Module Definition
└── README.md                 # Project Documentation
