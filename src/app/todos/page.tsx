'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CategoryFilter from '@/components/CategoryFilter';
import TodoCard from '@/components/TodoCard';

interface Todo {
  _id: string;
  title: string;
  description?: string;
  category: string;
  status: 'pending' | 'completed';
  dueDate?: string | null;
  dueTime?: string | null;
  isOverdue?: boolean;
}

export default function TodosPage() {
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [sortBy, setSortBy] = useState<string>('');
  const [filterOverdue, setFilterOverdue] = useState(false);
  const [filterToday, setFilterToday] = useState(false);
  const [userRole, setUserRole] = useState<string>('user');

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUserRole(data.role);
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
      }
    };
    fetchMe();
  }, []);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== 'All') {
        params.set('category', selectedCategory);
      }
      if (sortBy) {
        params.set('sortBy', sortBy);
      }
      if (filterOverdue) {
        params.set('overdue', 'true');
      }

      const url = `/api/todos?${params.toString()}`;
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Failed to fetch todos');
      }
      let result = await res.json();
      if (filterToday) {
        result = result.filter((t: Todo) =>
          t.dueDate && new Date(t.dueDate.slice(0, 10) + 'T00:00').toDateString() === new Date().toDateString() && !t.isOverdue
        );
      }
      setTodos(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, sortBy, filterOverdue, filterToday, router]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleUpdateTodo = (updatedTodo: Todo) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) => (todo._id === updatedTodo._id ? updatedTodo : todo))
    );
  };

  const handleDeleteTodo = (todoId: string) => {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo._id !== todoId));
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.push('/login');
        router.refresh();
      } else {
        alert('Logout failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error logging out');
    } finally {
      setLoggingOut(false);
    }
  };

  // Filter client-side based on category
  const filteredTodos = selectedCategory === 'All'
    ? todos
    : todos.filter((todo) => todo.category === selectedCategory);

  // Stats calculation
  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.status === 'completed').length;
  const pendingCount = totalCount - completedCount;

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-100 font-bold text-xl">
              ✓
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">TaskFlow</h1>
          </div>

          <div className="flex items-center gap-3">
            {userRole === 'admin' && (
              <Link
                href="/admin/todos"
                className="px-4 py-2 text-sm font-semibold text-indigo-600 hover:text-white hover:bg-indigo-600 border border-indigo-200 hover:border-indigo-600 rounded-xl transition cursor-pointer animate-fade-in"
              >
                Admin Panel
              </Link>
            )}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl border border-gray-200 hover:border-red-200 transition disabled:opacity-50 cursor-pointer"
            >
              {loggingOut ? 'Logging out...' : 'Log Out'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Workspace</h2>
            <p className="text-gray-500 text-sm">Stay organized and get things done.</p>
          </div>

          <Link
            href="/todos/new"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition shadow-md shadow-indigo-100 cursor-pointer"
          >
            <span className="mr-1.5 text-lg font-bold">+</span> New Todo
          </Link>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total</span>
            <span className="text-2xl font-bold text-gray-950 mt-1">{totalCount}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending</span>
            <span className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Completed</span>
            <span className="text-2xl font-bold text-emerald-600 mt-1">{completedCount}</span>
          </div>
        </div>

        {/* Category Filters */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Controls Row */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-200 rounded-full px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 bg-white shadow-sm cursor-pointer"
          >
            <option value="">Sort: Default</option>
            <option value="dueDate">Sort: Due date</option>
          </select>

          <button
            onClick={() => {
              setFilterOverdue((v) => !v);
              setFilterToday(false);
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 shadow-sm cursor-pointer
              ${
                filterOverdue
                  ? 'bg-red-100 text-red-700 border-red-300 shadow-red-100'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
          >
            Overdue only
          </button>

          <button
            onClick={() => {
              setFilterToday((v) => !v);
              setFilterOverdue(false);
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 shadow-sm cursor-pointer
              ${
                filterToday
                  ? 'bg-amber-100 text-amber-700 border-amber-300 shadow-amber-100'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
          >
            Due today
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 mb-6">
            {error}
          </div>
        )}

        {/* Todos list */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-500 font-medium">Loading your tasks...</p>
          </div>
        ) : filteredTodos.length > 0 ? (
          <div className="space-y-3">
            {filteredTodos.map((todo) => (
              <TodoCard
                key={todo._id}
                todo={todo}
                onUpdate={handleUpdateTodo}
                onDelete={handleDeleteTodo}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl text-gray-400">
              ⚡
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">No tasks found</h3>
            <p className="text-sm text-gray-500 mb-6">
              {selectedCategory === 'All'
                ? 'Create a task to get started.'
                : `No tasks found in the category "${selectedCategory}".`}
            </p>
            <Link
              href="/todos/new"
              className="inline-flex items-center px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-sm rounded-xl transition cursor-pointer"
            >
              Add First Task
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
