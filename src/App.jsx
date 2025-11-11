import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Check, X, Calendar, LogOut, User, Search, Star, Clock, TrendingUp, AlertCircle, CheckCircle, Download, Upload, Moon, Sun, BarChart3 } from 'lucide-react';

const TasklyApp = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('all');
  const [darkMode, setDarkMode] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    category: 'personal',
    isPinned: false
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('taskly_user');
    const savedDarkMode = localStorage.getItem('taskly_darkmode');
    if (savedDarkMode) setDarkMode(savedDarkMode === 'true');
    
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        loadUserTasks(user.id);
      } catch (e) {
        console.error('Error loading user:', e);
      }
    }
  }, []);

  const mockAPI = {
    register: async (data) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const user = {
        id: Date.now().toString(),
        email: data.email,
        name: data.name,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('taskly_user', JSON.stringify(user));
      return user;
    },
    login: async (data) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const user = {
        id: '12345',
        email: data.email,
        name: data.name || 'Demo User',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('taskly_user', JSON.stringify(user));
      return user;
    },
    getTasks: async (userId) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const savedTasks = localStorage.getItem(`taskly_tasks_${userId}`);
      return savedTasks ? JSON.parse(savedTasks) : [];
    },
    createTask: async (userId, task) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const newTask = {
        ...task,
        id: Date.now().toString(),
        userId,
        status: 'pending',
        isPinned: task.isPinned || false,
        createdAt: new Date().toISOString()
      };
      const tasks = await mockAPI.getTasks(userId);
      const updatedTasks = [...tasks, newTask];
      localStorage.setItem(`taskly_tasks_${userId}`, JSON.stringify(updatedTasks));
      return newTask;
    },
    updateTask: async (userId, taskId, updates) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const tasks = await mockAPI.getTasks(userId);
      const updatedTasks = tasks.map(t => 
        t.id === taskId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      );
      localStorage.setItem(`taskly_tasks_${userId}`, JSON.stringify(updatedTasks));
      return updatedTasks.find(t => t.id === taskId);
    },
    deleteTask: async (userId, taskId) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      const tasks = await mockAPI.getTasks(userId);
      const updatedTasks = tasks.filter(t => t.id !== taskId);
      localStorage.setItem(`taskly_tasks_${userId}`, JSON.stringify(updatedTasks));
      return true;
    }
  };

  const loadUserTasks = async (userId) => {
    try {
      const userTasks = await mockAPI.getTasks(userId);
      setTasks(userTasks);
    } catch (e) {
      console.error('Error loading tasks:', e);
    }
  };

  const handleAuth = async () => {
    if (!authForm.email || !authForm.password) {
      alert('Email dan password harus diisi');
      return;
    }
    
    try {
      const user = isLogin 
        ? await mockAPI.login(authForm)
        : await mockAPI.register(authForm);
      
      setCurrentUser(user);
      setAuthForm({ email: '', password: '', name: '' });
      await loadUserTasks(user.id);
    } catch (error) {
      alert('Authentication failed. Please try again.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTasks([]);
    localStorage.removeItem('taskly_user');
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('taskly_darkmode', newMode.toString());
  };

  const handleExportData = () => {
    const data = {
      user: currentUser,
      tasks: tasks,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskly-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.tasks && Array.isArray(data.tasks)) {
          localStorage.setItem(`taskly_tasks_${currentUser.id}`, JSON.stringify(data.tasks));
          setTasks(data.tasks);
          alert('Data berhasil diimport! 🎉');
        }
      } catch (error) {
        alert('File tidak valid!');
      }
    };
    reader.readAsText(file);
  };

  const handleTaskSubmit = async () => {
    if (!taskForm.title.trim()) {
      alert('Judul tugas tidak boleh kosong');
      return;
    }
    
    try {
      if (editingTask) {
        const updated = await mockAPI.updateTask(currentUser.id, editingTask.id, taskForm);
        setTasks(tasks.map(t => t.id === updated.id ? updated : t));
      } else {
        const newTask = await mockAPI.createTask(currentUser.id, taskForm);
        setTasks([...tasks, newTask]);
      }
      
      setShowTaskModal(false);
      setEditingTask(null);
      setTaskForm({ title: '', description: '', dueDate: '', priority: 'medium', category: 'personal', isPinned: false });
    } catch (error) {
      alert('Failed to save task. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
      try {
        await mockAPI.deleteTask(currentUser.id, taskId);
        setTasks(tasks.filter(t => t.id !== taskId));
      } catch (error) {
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const updated = await mockAPI.updateTask(currentUser.id, task.id, { status: newStatus });
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
    } catch (error) {
      alert('Failed to update task status. Please try again.');
    }
  };

  const handleTogglePin = async (task) => {
    try {
      const updated = await mockAPI.updateTask(currentUser.id, task.id, { isPinned: !task.isPinned });
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
    } catch (error) {
      alert('Failed to pin task. Please try again.');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || '',
      priority: task.priority,
      category: task.category,
      isPinned: task.isPinned || false
    });
    setShowTaskModal(true);
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'completed') return false;
    const days = getDaysUntilDue(task.dueDate);
    return days < 0;
  };

  const isUpcoming = (task) => {
    if (!task.dueDate || task.status === 'completed') return false;
    const days = getDaysUntilDue(task.dueDate);
    return days >= 0 && days <= 2;
  };

  const filteredTasks = tasks
    .filter(task => {
      if (filterStatus !== 'all' && task.status !== filterStatus) return false;
      if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
      if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      
      if (viewMode === 'today') {
        const today = new Date().toISOString().split('T')[0];
        return task.dueDate === today;
      }
      if (viewMode === 'overdue') {
        return isOverdue(task);
      }
      if (viewMode === 'upcoming') {
        return isUpcoming(task);
      }
      
      return true;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-700 border-green-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'work': return 'bg-blue-100 text-blue-700';
      case 'personal': return 'bg-purple-100 text-purple-700';
      case 'study': return 'bg-indigo-100 text-indigo-700';
      case 'health': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const completionRate = tasks.length > 0 
    ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100)
    : 0;

  const overdueTasks = tasks.filter(isOverdue).length;
  const upcomingTasks = tasks.filter(isUpcoming).length;

  const bgColor = darkMode ? '#1a1a1a' : '#ECEBE4';
  const cardBg = darkMode ? '#2a2a2a' : 'white';
  const textColor = darkMode ? '#ECEBE4' : '#2d2d2d';
  const primaryColor = '#CC998D';
  const secondaryColor = '#ECEBE4';

  if (!currentUser) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '1.5rem',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.15)',
          padding: '2.5rem',
          width: '100%',
          maxWidth: '28rem'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              display: 'inline-block',
              padding: '1rem',
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              borderRadius: '1rem',
              marginBottom: '1rem'
            }}>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', margin: 0 }}>T</h1>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: primaryColor, marginBottom: '0.5rem' }}>Taskly</h1>
            <p style={{ color: '#6B7280' }}>Kelola Tugas Lebih Mudah</p>
          </div>

          <div style={{ 
            display: 'flex', 
            marginBottom: '1.5rem', 
            background: '#F3F4F6', 
            borderRadius: '0.75rem', 
            padding: '0.25rem' 
          }}>
            <button
              onClick={() => setIsLogin(true)}
              style={{
                flex: 1,
                padding: '0.625rem',
                borderRadius: '0.5rem',
                fontWeight: '600',
                border: 'none',
                cursor: 'pointer',
                background: isLogin ? primaryColor : 'transparent',
                color: isLogin ? 'white' : '#6B7280',
                boxShadow: isLogin ? '0 2px 8px rgba(204, 153, 141, 0.3)' : 'none',
                transition: 'all 0.3s'
              }}
            >
              Masuk
            </button>
            <button
              onClick={() => setIsLogin(false)}
              style={{
                flex: 1,
                padding: '0.625rem',
                borderRadius: '0.5rem',
                fontWeight: '600',
                border: 'none',
                cursor: 'pointer',
                background: !isLogin ? primaryColor : 'transparent',
                color: !isLogin ? 'white' : '#6B7280',
                boxShadow: !isLogin ? '0 2px 8px rgba(204, 153, 141, 0.3)' : 'none',
                transition: 'all 0.3s'
              }}
            >
              Daftar
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!isLogin && (
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #E5E7EB',
                  borderRadius: '0.75rem',
                  fontSize: '1rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = primaryColor}
                onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              style={{
                width: '100%',
                padding: '0.875rem 1rem',
                border: '2px solid #E5E7EB',
                borderRadius: '0.75rem',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = primaryColor}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              style={{
                width: '100%',
                padding: '0.875rem 1rem',
                border: '2px solid #E5E7EB',
                borderRadius: '0.75rem',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = primaryColor}
              onBlur={(e) => e.target.style.borderColor = '#E5E7EB'}
            />
            <button
              onClick={handleAuth}
              style={{
                width: '100%',
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                color: '#2d2d2d',
                padding: '0.875rem',
                borderRadius: '0.75rem',
                fontWeight: '700',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1rem',
                transition: 'transform 0.2s, box-shadow 0.3s',
                boxShadow: '0 4px 15px rgba(204, 153, 141, 0.3)'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(204, 153, 141, 0.4)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(204, 153, 141, 0.3)';
              }}
            >
              {isLogin ? 'Masuk' : 'Daftar'}
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: bgColor, transition: 'background 0.3s' }}>
      <header style={{
        background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 40
      }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div style={{
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                padding: '0.375rem 1rem',
                borderRadius: '0.75rem'
              }}>
                <h1 className="text-2xl font-bold" style={{ color: '#2d2d2d' }}>Taskly</h1>
              </div>
              <span style={{ color: '#2d2d2d', opacity: 0.6 }}>|</span>
              <span style={{ color: '#2d2d2d', fontWeight: '500' }}>Dashboard</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={toggleDarkMode}
                className="p-2.5 rounded-lg transition-all"
                style={{
                  background: 'rgba(255, 255, 255, 0.25)',
                  color: '#2d2d2d',
                  cursor: 'pointer'
                }}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button
                onClick={() => setShowStatsModal(true)}
                className="p-2.5 rounded-lg transition-all"
                style={{
                  background: 'rgba(255, 255, 255, 0.25)',
                  color: '#2d2d2d',
                  cursor: 'pointer'
                }}
                title="Statistik"
              >
                <BarChart3 size={20} />
              </button>
              <div className="flex items-center space-x-2" style={{
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                padding: '0.5rem 1rem',
                borderRadius: '0.75rem',
                color: '#2d2d2d'
              }}>
                <User size={20} />
                <span className="hidden sm:inline font-medium">{currentUser.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-all"
                style={{
                  background: 'rgba(255, 255, 255, 0.25)',
                  color: '#2d2d2d',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                <LogOut size={20} />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Progress Bar */}
        <div className="p-6 rounded-2xl shadow-sm mb-6" style={{ background: cardBg }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <TrendingUp size={22} style={{ color: primaryColor }} />
              <h3 className="font-bold text-lg" style={{ color: textColor }}>Progress Keseluruhan</h3>
            </div>
            <span className="text-3xl font-bold" style={{ color: primaryColor }}>{completionRate}%</span>
          </div>
          <div className="w-full rounded-full h-3.5" style={{ background: darkMode ? '#3a3a3a' : '#E5E7EB' }}>
            <div 
              className="h-3.5 rounded-full transition-all duration-700"
              style={{ 
                width: `${completionRate}%`,
                background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`
              }}
            />
          </div>
          <p className="text-sm mt-2" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>
            {tasks.filter(t => t.status === 'completed').length} dari {tasks.length} tugas selesai
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Tugas', value: tasks.length, color: primaryColor, border: primaryColor },
            { label: 'Selesai', value: tasks.filter(t => t.status === 'completed').length, color: '#10B981', border: '#10B981' },
            { label: 'Segera Deadline', value: upcomingTasks, color: '#F59E0B', border: '#F59E0B' },
            { label: 'Terlambat', value: overdueTasks, color: '#EF4444', border: '#EF4444' }
          ].map((stat, i) => (
            <div key={i} className="p-6 rounded-2xl shadow-sm border-l-4 hover:shadow-lg transition-all" style={{
              background: cardBg,
              borderColor: stat.border
            }}>
              <p className="text-sm mb-1" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>{stat.label}</p>
              <p className="text-4xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="p-4 rounded-2xl shadow-sm mb-6" style={{ background: cardBg }}>
          <div className="flex flex-wrap gap-3">
            {[
              { mode: 'all', label: 'Semua Tugas', icon: null },
              { mode: 'today', label: 'Hari Ini', icon: <Calendar size={18} /> },
              { mode: 'upcoming', label: `Segera (${upcomingTasks})`, icon: <Clock size={18} /> },
              { mode: 'overdue', label: `Terlambat (${overdueTasks})`, icon: <AlertCircle size={18} /> }
            ].map(item => (
              <button
                key={item.mode}
                onClick={() => setViewMode(item.mode)}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl font-semibold transition-all"
                style={{
                  background: viewMode === item.mode ? primaryColor : (darkMode ? '#3a3a3a' : '#F3F4F6'),
                  color: viewMode === item.mode ? 'white' : textColor,
                  cursor: 'pointer',
                  boxShadow: viewMode === item.mode ? '0 4px 12px rgba(204, 153, 141, 0.3)' : 'none'
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="p-4 rounded-2xl shadow-sm mb-6" style={{ background: cardBg }}>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-64 relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: '#9CA3AF' }} />
              <input
                type="text"
                placeholder="Cari tugas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border-2 rounded-xl outline-none transition-all"
                style={{
                  boxSizing: 'border-box',
                  borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                  background: darkMode ? '#2a2a2a' : 'white',
                  color: textColor
                }}
                onFocus={(e) => e.target.style.borderColor = primaryColor}
                onBlur={(e) => e.target.style.borderColor = darkMode ? '#3a3a3a' : '#E5E7EB'}
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 border-2 rounded-xl outline-none font-medium"
              style={{
                borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                background: darkMode ? '#2a2a2a' : 'white',
                color: textColor
              }}
            >
              <option value="all">Semua Status</option>
              <option value="pending">Aktif</option>
              <option value="completed">Selesai</option>
            </select>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="px-4 py-2.5 border-2 rounded-xl outline-none font-medium"
              style={{
                borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                background: darkMode ? '#2a2a2a' : 'white',
                color: textColor
              }}
            >
              <option value="all">Semua Prioritas</option>
              <option value="high">Tinggi</option>
              <option value="medium">Sedang</option>
              <option value="low">Rendah</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleExportData}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium transition-all"
                style={{
                  background: darkMode ? '#3a3a3a' : '#F3F4F6',
                  color: textColor,
                  cursor: 'pointer'
                }}
                title="Export Data"
              >
                <Download size={20} />
              </button>
              <label
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium transition-all"
                style={{
                  background: darkMode ? '#3a3a3a' : '#F3F4F6',
                  color: textColor,
                  cursor: 'pointer'
                }}
                title="Import Data"
              >
                <Upload size={20} />
                <input type="file" accept=".json" onChange={handleImportData} style={{ display: 'none' }} />
              </label>
              <button
                onClick={() => {
                  setEditingTask(null);
                  setTaskForm({ title: '', description: '', dueDate: '', priority: 'medium', category: 'personal', isPinned: false });
                  setShowTaskModal(true);
                }}
                className="flex items-center space-x-2 px-6 py-2.5 text-white rounded-xl transition-all font-semibold"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(204, 153, 141, 0.3)'
                }}
              >
                <Plus size={20} />
                <span>Tambah Tugas</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="p-12 rounded-2xl shadow-sm text-center" style={{ background: cardBg }}>
              <div className="inline-block p-6 rounded-full mb-4" style={{ background: darkMode ? '#3a3a3a' : '#F3F4F6' }}>
                <CheckCircle size={48} style={{ color: primaryColor }} />
              </div>
              <p className="text-lg mb-2 font-semibold" style={{ color: textColor }}>
                {searchQuery ? 'Tidak ada tugas yang cocok' : 'Tidak ada tugas'}
              </p>
              <p className="text-sm" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>
                {searchQuery ? 'Coba kata kunci lain' : 'Klik "Tambah Tugas" untuk membuat tugas baru'}
              </p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className="p-5 rounded-2xl shadow-sm border-l-4 hover:shadow-lg transition-all"
                style={{
                  background: task.status === 'completed' ? (darkMode ? '#2a2a2a' : cardBg) : 
                    isOverdue(task) ? (darkMode ? '#3a1f1f' : '#FEE2E2') :
                    isUpcoming(task) ? (darkMode ? '#3a2f1f' : '#FEF3C7') : cardBg,
                  borderColor: task.status === 'completed' ? '#10B981' : 
                    isOverdue(task) ? '#EF4444' :
                    isUpcoming(task) ? '#F59E0B' :
                    task.priority === 'high' ? '#EF4444' :
                    task.priority === 'medium' ? '#F59E0B' : '#10B981',
                  opacity: task.status === 'completed' ? 0.7 : 1
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <button
                      onClick={() => handleToggleStatus(task)}
                      className="mt-1 flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all"
                      style={{
                        background: task.status === 'completed' ? '#10B981' : 'transparent',
                        borderColor: task.status === 'completed' ? '#10B981' : '#D1D5DB',
                        cursor: 'pointer'
                      }}
                    >
                      {task.status === 'completed' && <Check size={16} className="text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {task.isPinned && (
                          <Star size={18} className="text-yellow-500 fill-yellow-500" />
                        )}
                        <h3 className={`text-lg font-bold ${task.status === 'completed' ? 'line-through' : ''}`} 
                          style={{ color: task.status === 'completed' ? '#9CA3AF' : textColor }}>
                          {task.title}
                        </h3>
                      </div>
                      {task.description && (
                        <p className="text-sm mb-3" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>{task.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${getPriorityColor(task.priority)}`}>
                          {task.priority === 'high' ? 'Tinggi' : task.priority === 'medium' ? 'Sedang' : 'Rendah'}
                        </span>
                        <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${getCategoryColor(task.category)}`}>
                          {task.category === 'work' ? 'Kerja' : 
                           task.category === 'study' ? 'Belajar' : 
                           task.category === 'health' ? 'Kesehatan' : 'Personal'}
                        </span>
                        {task.dueDate && (
                          <span className={`flex items-center space-x-1 text-xs px-3 py-1.5 rounded-full font-bold ${
                            isOverdue(task) ? 'bg-red-100 text-red-700' :
                            isUpcoming(task) ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            <Calendar size={14} />
                            <span>{new Date(task.dueDate).toLocaleDateString('id-ID')}</span>
                            {isOverdue(task) && <span> (Terlambat!)</span>}
                            {isUpcoming(task) && getDaysUntilDue(task.dueDate) === 0 && <span> (Hari ini!)</span>}
                            {isUpcoming(task) && getDaysUntilDue(task.dueDate) > 0 && <span> ({getDaysUntilDue(task.dueDate)} hari)</span>}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleTogglePin(task)}
                      className="p-2 rounded-xl transition-all"
                      style={{
                        color: task.isPinned ? '#EAB308' : '#9CA3AF',
                        cursor: 'pointer',
                        background: darkMode ? '#3a3a3a' : '#F9FAFB'
                      }}
                      title={task.isPinned ? 'Unpin' : 'Pin tugas'}
                    >
                      <Star size={18} className={task.isPinned ? 'fill-yellow-500' : ''} />
                    </button>
                    <button
                      onClick={() => handleEditTask(task)}
                      className="p-2 rounded-xl transition-all"
                      style={{
                        color: primaryColor,
                        cursor: 'pointer',
                        background: darkMode ? '#3a3a3a' : '#F9FAFB'
                      }}
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 text-red-600 rounded-xl transition-all"
                      style={{
                        cursor: 'pointer',
                        background: darkMode ? '#3a3a3a' : '#F9FAFB'
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{
          background: 'rgba(0, 0, 0, 0.6)'
        }}>
          <div className="rounded-2xl shadow-2xl w-full max-w-2xl" style={{ background: cardBg }}>
            <div className="flex justify-between items-center p-6 text-white rounded-t-2xl" style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
            }}>
              <div className="flex items-center space-x-3">
                <BarChart3 size={24} />
                <h2 className="text-xl font-bold" style={{ color: '#2d2d2d' }}>Statistik Produktivitas</h2>
              </div>
              <button
                onClick={() => setShowStatsModal(false)}
                className="p-1 rounded-xl transition-all hover:bg-white hover:bg-opacity-20"
                style={{ cursor: 'pointer', color: '#2d2d2d' }}
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl" style={{ background: darkMode ? '#3a3a3a' : '#F9FAFB' }}>
                  <p className="text-sm mb-1" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>Total Tugas Dibuat</p>
                  <p className="text-3xl font-bold" style={{ color: primaryColor }}>{tasks.length}</p>
                </div>
                <div className="p-4 rounded-xl" style={{ background: darkMode ? '#3a3a3a' : '#F9FAFB' }}>
                  <p className="text-sm mb-1" style={{ color: darkMode ? '#9CA3AF' : '#6B7280' }}>Tingkat Penyelesaian</p>
                  <p className="text-3xl font-bold text-green-600">{completionRate}%</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-bold mb-3" style={{ color: textColor }}>Breakdown Kategori</h3>
                {['personal', 'work', 'study', 'health'].map(cat => {
                  const count = tasks.filter(t => t.category === cat).length;
                  const percentage = tasks.length > 0 ? (count / tasks.length * 100).toFixed(0) : 0;
                  return (
                    <div key={cat} className="mb-3">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium" style={{ color: textColor }}>
                          {cat === 'work' ? 'Kerja' : cat === 'study' ? 'Belajar' : cat === 'health' ? 'Kesehatan' : 'Personal'}
                        </span>
                        <span className="text-sm font-bold" style={{ color: primaryColor }}>{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full rounded-full h-2" style={{ background: darkMode ? '#3a3a3a' : '#E5E7EB' }}>
                        <div className="h-2 rounded-full" style={{ 
                          width: `${percentage}%`,
                          background: primaryColor
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div>
                <h3 className="font-bold mb-3" style={{ color: textColor }}>Breakdown Prioritas</h3>
                {['high', 'medium', 'low'].map(pri => {
                  const count = tasks.filter(t => t.priority === pri).length;
                  const percentage = tasks.length > 0 ? (count / tasks.length * 100).toFixed(0) : 0;
                  return (
                    <div key={pri} className="mb-3">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium" style={{ color: textColor }}>
                          {pri === 'high' ? 'Tinggi' : pri === 'medium' ? 'Sedang' : 'Rendah'}
                        </span>
                        <span className="text-sm font-bold" style={{ color: primaryColor }}>{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full rounded-full h-2" style={{ background: darkMode ? '#3a3a3a' : '#E5E7EB' }}>
                        <div className="h-2 rounded-full" style={{ 
                          width: `${percentage}%`,
                          background: pri === 'high' ? '#EF4444' : pri === 'medium' ? '#F59E0B' : '#10B981'
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50" style={{
          background: 'rgba(0, 0, 0, 0.6)'
        }}>
          <div className="rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" style={{ background: cardBg }}>
            <div className="flex justify-between items-center p-6 text-white rounded-t-2xl sticky top-0" style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
            }}>
              <h2 className="text-xl font-bold" style={{ color: '#2d2d2d' }}>
                {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
              </h2>
              <button
                onClick={() => {
                  setShowTaskModal(false);
                  setEditingTask(null);
                }}
                className="p-1 rounded-xl transition-all hover:bg-white hover:bg-opacity-20"
                style={{ cursor: 'pointer', color: '#2d2d2d' }}
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: textColor }}>Judul Tugas *</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 rounded-xl outline-none transition-all"
                  style={{
                    boxSizing: 'border-box',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    background: darkMode ? '#2a2a2a' : 'white',
                    color: textColor
                  }}
                  placeholder="Masukkan judul tugas"
                  onFocus={(e) => e.target.style.borderColor = primaryColor}
                  onBlur={(e) => e.target.style.borderColor = darkMode ? '#3a3a3a' : '#E5E7EB'}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: textColor }}>Deskripsi</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full px-4 py-3 border-2 rounded-xl outline-none transition-all"
                  style={{
                    boxSizing: 'border-box',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    background: darkMode ? '#2a2a2a' : 'white',
                    color: textColor
                  }}
                  placeholder="Tambahkan deskripsi (opsional)"
                  rows="3"
                  onFocus={(e) => e.target.style.borderColor = primaryColor}
                  onBlur={(e) => e.target.style.borderColor = darkMode ? '#3a3a3a' : '#E5E7EB'}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: textColor }}>Tanggal Jatuh Tempo</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full px-4 py-3 border-2 rounded-xl outline-none transition-all"
                  style={{
                    boxSizing: 'border-box',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    background: darkMode ? '#2a2a2a' : 'white',
                    color: textColor
                  }}
                  onFocus={(e) => e.target.style.borderColor = primaryColor}
                  onBlur={(e) => e.target.style.borderColor = darkMode ? '#3a3a3a' : '#E5E7EB'}
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: textColor }}>Prioritas</label>
                <select
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  className="w-full px-4 py-3 border-2 rounded-xl outline-none font-medium"
                  style={{
                    boxSizing: 'border-box',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    background: darkMode ? '#2a2a2a' : 'white',
                    color: textColor
                  }}
                >
                  <option value="low">Rendah</option>
                  <option value="medium">Sedang</option>
                  <option value="high">Tinggi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: textColor }}>Kategori</label>
                <select
                  value={taskForm.category}
                  onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                  className="w-full px-4 py-3 border-2 rounded-xl outline-none font-medium"
                  style={{
                    boxSizing: 'border-box',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    background: darkMode ? '#2a2a2a' : 'white',
                    color: textColor
                  }}
                >
                  <option value="personal">Personal</option>
                  <option value="work">Kerja</option>
                  <option value="study">Belajar</option>
                  <option value="health">Kesehatan</option>
                </select>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-xl" style={{ background: darkMode ? '#3a3a3a' : '#F9FAFB' }}>
                <input
                  type="checkbox"
                  id="isPinned"
                  checked={taskForm.isPinned}
                  onChange={(e) => setTaskForm({ ...taskForm, isPinned: e.target.checked })}
                  className="w-5 h-5 rounded"
                  style={{ cursor: 'pointer', accentColor: primaryColor }}
                />
                <label htmlFor="isPinned" className="flex items-center space-x-2 text-sm font-bold" style={{ color: textColor, cursor: 'pointer' }}>
                  <Star size={18} className="text-yellow-500" />
                  <span>Pin tugas ini di atas</span>
                </label>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowTaskModal(false);
                    setEditingTask(null);
                  }}
                  className="flex-1 px-4 py-3 border-2 rounded-xl transition-all font-semibold"
                  style={{
                    cursor: 'pointer',
                    borderColor: darkMode ? '#3a3a3a' : '#E5E7EB',
                    color: textColor,
                    background: darkMode ? '#2a2a2a' : 'white'
                  }}
                >
                  Batal
                </button>
                <button
                  onClick={handleTaskSubmit}
                  className="flex-1 px-4 py-3 text-white rounded-xl transition-all font-bold"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(204, 153, 141, 0.3)'
                  }}
                >
                  {editingTask ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasklyApp;