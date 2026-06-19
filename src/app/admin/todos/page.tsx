'use client';

import React, { useEffect, useState } from 'react';
import TodoCard from '@/components/TodoCard';

interface UserPopulated {
  _id: string;
  name: string;
  email: string;
}

interface Todo {
  _id: string;
  title: string;
  description?: string;
  category: string;
  status: 'pending' | 'completed';
  dueDate?: string | null;
  dueTime?: string | null;
  isOverdue?: boolean;
  userId?: string | UserPopulated;
}

export default function AdminTodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedUser, setSelectedUser] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchTodos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.set('category', selectedCategory);
      }
      if (selectedStatus && selectedStatus !== 'All') {
        params.set('status', selectedStatus);
      }
      if (selectedUser && selectedUser !== 'All') {
        params.set('userId', selectedUser);
      }

      const res = await fetch(`/api/admin/todos?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to fetch todos');
      }
      const data = await res.json();
      setTodos(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [selectedCategory, selectedStatus, selectedUser]);

  const handleUpdateTodo = (updatedTodo: Todo) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) => (todo._id === updatedTodo._id ? updatedTodo : todo))
    );
  };

  const handleDeleteTodo = (todoId: string) => {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo._id !== todoId));
  };

  const categories = ['All', 'Education', 'Sports', 'Work', 'Personal', 'Other'];
  const statuses = ['All', 'pending', 'completed'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Manage All Tasks</h2>
          <p className="text-gray-500 text-sm">Monitor and moderate user activities.</p>
        </div>
        <div className="bg-white px-4 py-2 border border-gray-200 rounded-xl shadow-sm">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Tasks</span>
          <h3 className="text-2xl font-bold text-gray-950 leading-tight mt-0.5">{todos.length}</h3>
        </div>
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 bg-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Status
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 bg-white"
          >
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All' : st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
            Owner (User)
          </label>
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 bg-white"
          >
            <option value="All">All Users</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Todos list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500 font-medium">Loading all tasks...</p>
        </div>
      ) : todos.length > 0 ? (
        <div className="space-y-3">
          {todos.map((todo) => (
            <TodoCard
              key={todo._id}
              todo={todo}
              onUpdate={handleUpdateTodo}
              onDelete={handleDeleteTodo}
              isAdminView={true}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-gray-400">
            ⚡
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No tasks found</h3>
          <p className="text-sm text-gray-500">
            There are no matching user tasks in the database.
          </p>
        </div>
      )}
    </div>
  );
}
