# 🚀 Smart Task Manager

A high-performance, real-time Task Management System built with **Flask**, **PostgreSQL**, and **WebSockets**. This application features an advanced analytics dashboard powered by **Pandas** and **NumPy** to provide deep insights into task productivity.

---

## ✨ Key Features

- **🔐 Secure Authentication** — Robust Login/Registration system using `Flask-Login` and `Bcrypt` password hashing.
- **📊 Real-time Analytics** — Instant calculation of task metrics (Completion Rate, Status Breakdown) using `Pandas` & `NumPy`.
- **⚡ Live Updates** — Real-time UI updates via `SocketIO` (no page refresh needed when tasks are added/edited).
- **📱 Premium Responsive UI** — A modern, glassmorphism-inspired dark interface that works on all devices.
- **🌐 RESTful API** — Fully documented API endpoints for third-party integrations.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Python, Flask |
| **Database** | PostgreSQL |
| **ORM** | Flask-SQLAlchemy |
| **Real-time** | Flask-SocketIO (WebSockets) |
| **Data Engine** | Pandas, NumPy |
| **Auth** | Flask-Login, Flask-Bcrypt |
| **Frontend** | Vanilla HTML5, CSS3, JavaScript (ES6+) |

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.9+
- PostgreSQL 12+

### 2. Installation
```bash
# Clone the repository
git clone [https://github.com/yourusername/smart-task-manager.git](https://github.com/Nileshkagne/smart-task-manager.git)
cd smart-task-manager

# Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Database Setup
Create a new database in PostgreSQL:
```sql
CREATE DATABASE smart_task_manager;
```

### 4. Configuration
Create a `.env` file in the root directory (refer to `.env.example`):
```env
SECRET_KEY=your_secure_random_key
DATABASE_URL=postgresql://username:password@localhost:5432/smart_task_manager
```

### 5. Run the App
```bash
python run.py
```
Visit **http://localhost:5000** to start managing your tasks!

---

## 📂 Project Structure

```text
smart-task-manager/
├── app/
│   ├── analytics/       # Pandas & NumPy logic
│   ├── api/             # REST API endpoints
│   ├── main/            # Web routes & Auth
│   ├── static/          # CSS & JS assets
│   ├── templates/       # HTML layouts
│   └── models.py        # Database Schema
├── run.py               # Entry point
├── config.py            # App configuration
├── schema.sql           # Database export
└── .env.example         # Template for secrets
```

---

## 🔗 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Fetch all user tasks |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/<id>` | Update task details/status |
| `DELETE` | `/api/tasks/<id>` | Remove a task |

---

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
*Built as part of the Python Development Internship Assignment.*
