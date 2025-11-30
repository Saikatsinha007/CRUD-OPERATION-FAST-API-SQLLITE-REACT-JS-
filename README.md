# Task Manager CRUD Application

A modern full-stack CRUD application for managing tasks, built with **React.js**, **FastAPI**, and **SQLite**.

## ✨ Features

- ✅ **Create** new tasks with title, name, and date
- 📖 **Read** and display all tasks in a beautiful card layout
- ✏️ **Update** existing tasks
- 🗑️ **Delete** tasks with confirmation
- 🎨 **Premium UI** with glassmorphism design and smooth animations
- 🌙 **Dark theme** with vibrant gradients
- 📱 **Responsive** design for all screen sizes

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **SQLite** - Lightweight database
- **Uvicorn** - ASGI server

### Frontend
- **React.js** - UI library
- **Vite** - Build tool and dev server
- **Vanilla CSS** - Custom styling with glassmorphism

## 📁 Project Structure

```
jj/
├── backend/
│   ├── main.py           # FastAPI application
│   ├── models.py         # Database models
│   ├── schemas.py        # Pydantic schemas
│   ├── database.py       # Database configuration
│   ├── requirements.txt  # Python dependencies
│   └── tasks.db          # SQLite database (created automatically)
└── frontend/
    ├── src/
    │   ├── App.jsx       # Main React component
    │   └── index.css     # Styling
    └── package.json      # Node dependencies
```

## 🚀 Getting Started

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Start the FastAPI server:
```bash
uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/{id}` | Get a single task |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

### Request/Response Examples

**Create Task (POST /api/tasks)**
```json
{
  "title": "Complete project",
  "name": "John Doe",
  "date": "2025-12-01"
}
```

**Response**
```json
{
  "id": 1,
  "title": "Complete project",
  "name": "John Doe",
  "date": "2025-12-01"
}
```

## 🎨 UI Features

- **Glassmorphism Cards** - Modern frosted glass effect
- **Smooth Animations** - Fade-in effects and hover transitions
- **Color-Coded Actions** - Visual feedback for different operations
- **Empty State** - Friendly message when no tasks exist
- **Form Validation** - Required fields with proper error handling
- **Responsive Grid** - Adapts to different screen sizes

## 🔧 Development

### Backend Development

The backend uses FastAPI with SQLAlchemy ORM. The database is automatically created on first run.

To view API documentation, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Frontend Development

The frontend is built with React and Vite for fast development. All styling is done with vanilla CSS for maximum control.

Hot reload is enabled by default - changes will reflect immediately.

## 📝 Database Schema

**Task Table**
| Column | Type | Description |
|--------|------|-------------|
| id | Integer | Primary key (auto-increment) |
| title | String | Task title |
| name | String | Person's name |
| date | Date | Task date |

## 🎯 Usage

1. **Add a Task**: Fill in the form at the top and click "Create Task"
2. **View Tasks**: All tasks are displayed in cards below the form
3. **Edit a Task**: Click the "Edit" button on any task card
4. **Delete a Task**: Click the "Delete" button and confirm

## 🚀 Production Build

### Backend
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend
```bash
npm run build
npm run preview
```

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and use this project as a template for your own CRUD applications!

---

**Built with ❤️ using React.js, FastAPI, and SQLite**
