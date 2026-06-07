# Gamified Gym Health Monitoring System

A full-stack gamified fitness web application with 3D avatar visualization.

## Features
- 3D Avatar that reflects health stats
- Game mechanics (XP, levels, streaks)
- Workout tracking
- Goal-based recommendations
- API-ready for future Android + smartwatch integration

## Tech Stack
- Backend: Python (Flask) + SQLite
- Frontend: HTML + Tailwind CSS + Vanilla JavaScript
- 3D Rendering: Three.js
- Communication: REST APIs (JSON)

## Installation

1. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python run.py
```

4. Open browser at: http://localhost:5000

## API Endpoints
- POST /register
- POST /login
- POST /logout
- GET /dashboard
- POST /update-choice
- POST /log-workout
- GET /get-avatar-state
- GET /recommendations
- GET /admin/users

## Project Structure
```
c:/new_gym_project/
├── app/
│   ├── __init__.py          # Flask app factory
│   ├── routes.py            # All API endpoints
│   ├── models.py            # Database models
│   ├── game_engine.py       # Game logic and formulas
│   └── auth.py              # Authentication functions
├── static/
│   ├── js/
│   │   ├── main.js          # Real-time interactions
│   │   └── avatar.js        # Three.js avatar system
├── templates/
│   ├── base.html            # Base template
│   ├── index.html           # Landing page
│   ├── login.html           # Login page
│   ├── register.html        # Registration page
│   └── dashboard.html       # Main dashboard
├── instance/
│   └── gym.db               # SQLite database (auto-created)
├── requirements.txt         # Python dependencies
├── README.md                # This file
└── run.py                   # Application entry point
```
