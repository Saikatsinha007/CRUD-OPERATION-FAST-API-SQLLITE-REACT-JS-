import { useState, useEffect } from 'react';
import './index.css';

const API_URL = 'http://localhost:8000/api';

function App() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  // Form states
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: ''
  });

  // Task states
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    name: '',
    date: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchCurrentUser(token);
    }
  }, []);

  // Fetch current user
  const fetchCurrentUser = async (token) => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
        setIsAuthenticated(true);
        fetchTasks(token);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
    }
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authForm.username,
          password: authForm.password
        })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        await fetchCurrentUser(data.access_token);
        setAuthForm({ username: '', email: '', password: '' });
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  // Handle register
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    console.log('handleRegister called with:', authForm);

    try {
      console.log('Sending registration request...');
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });

      console.log('Registration response status:', response.status);

      if (response.ok) {
        console.log('Registration successful, attempting auto-login...');
        // Auto-login after registration
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: authForm.username,
            password: authForm.password
          })
        });

        console.log('Login response status:', loginResponse.status);

        if (loginResponse.ok) {
          const data = await loginResponse.json();
          console.log('Login successful, setting token...');
          localStorage.setItem('token', data.access_token);
          await fetchCurrentUser(data.access_token);
          setAuthForm({ username: '', email: '', password: '' });
        } else {
          const errorData = await loginResponse.json();
          console.error('Login failed:', errorData);
          setError(errorData.detail || 'Login after registration failed');
        }
      } else {
        const errorData = await response.json();
        console.error('Registration failed:', errorData);
        setError(errorData.detail || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('Network error. Please try again.');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setTasks([]);
  };

  // Fetch all tasks
  const fetchTasks = async (token) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
    }
  };

  // Create or Update task
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    try {
      if (editingId) {
        const response = await fetch(`${API_URL}/tasks/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        });
        const updatedTask = await response.json();
        setTasks(tasks.map(task => task.id === editingId ? updatedTask : task));
        setEditingId(null);
      } else {
        const response = await fetch(`${API_URL}/tasks`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        });
        const newTask = await response.json();
        setTasks([...tasks, newTask]);
      }

      setFormData({ title: '', name: '', date: '' });
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    const token = localStorage.getItem('token');
    try {
      await fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setTasks(tasks.filter(task => task.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // Edit task
  const handleEdit = (task) => {
    setFormData({
      title: task.title,
      name: task.name,
      date: task.date
    });
    setEditingId(task.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel edit
  const handleCancel = () => {
    setFormData({ title: '', name: '', date: '' });
    setEditingId(null);
  };

  // If not authenticated, show login/register
  if (!isAuthenticated) {
    return (
      <div className="auth-container">
        <div className="auth-card glass-card">
          <h1 style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px',
            textAlign: 'center'
          }}>
            🔐 Task Manager
          </h1>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '32px' }}>
            {authMode === 'login' ? 'Welcome back!' : 'Create your account'}
          </p>

          {error && (
            <div style={{
              padding: '12px 16px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-md)',
              color: '#ef4444',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
            <div className="input-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={authForm.username}
                onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                placeholder="Enter your username"
                required
              />
            </div>

            {authMode === 'register' && (
              <div className="input-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="Enter your email"
                  required
                />
              </div>
            )}

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '16px' }}>
              {authMode === 'login' ? '🔓 Login' : '✨ Create Account'}
            </button>

            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setError('');
                  setAuthForm({ username: '', email: '', password: '' });
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent-primary)',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {authMode === 'login' ? "Don't have an account? Register" : 'Already have an account? Login'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Main app (authenticated)
  return (
    <div className="container">
      {/* Header with user info */}
      <header className="text-center mb-4 fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div></div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '800',
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Task Manager
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              padding: '8px 16px',
              background: 'rgba(99, 102, 241, 0.2)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)'
            }}>
              👤 {currentUser?.username}
            </div>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '8px 16px' }}>
              🚪 Logout
            </button>
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>
          Manage your tasks with style ✨
        </p>
      </header>

      {/* Task Form */}
      <div className="glass-card mb-4 fade-in" style={{ padding: '32px' }}>
        <h2 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '700' }}>
          {editingId ? '✏️ Edit Task' : '➕ Add New Task'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary">
              {editingId ? '💾 Update Task' : '➕ Create Task'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                ❌ Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Task List */}
      <div>
        <h2 style={{ marginBottom: '24px', fontSize: '28px', fontWeight: '700' }}>
          📋 Your Tasks ({tasks.length})
        </h2>

        {loading ? (
          <div className="spinner"></div>
        ) : tasks.length === 0 ? (
          <div className="glass-card text-center" style={{ padding: '60px 32px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📝</div>
            <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>No tasks yet</h3>
            <p style={{ color: 'var(--text-muted)' }}>Create your first task to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className="glass-card fade-in"
                style={{
                  padding: '24px',
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      marginBottom: '12px',
                      color: 'var(--text-primary)'
                    }}>
                      {task.title}
                    </h3>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: 'var(--text-secondary)'
                      }}>
                        <span style={{ fontSize: '18px' }}>👤</span>
                        <span>{task.name}</span>
                      </div>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        color: 'var(--text-secondary)'
                      }}>
                        <span style={{ fontSize: '18px' }}>📅</span>
                        <span>{new Date(task.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}</span>
                      </div>
                    </div>

                    <div style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      background: 'rgba(99, 102, 241, 0.2)',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: 'var(--accent-primary)'
                    }}>
                      ID: {task.id}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                    <button
                      onClick={() => handleEdit(task)}
                      className="btn btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="btn btn-danger"
                      style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="text-center mt-4" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
        <p>Built with React.js, FastAPI & SQLite 🚀 | Secured with JWT 🔐</p>
      </footer>
    </div>
  );
}

export default App;
