'use client';

import React, { useState } from 'react';
import TodoForm from './TodoForm';

interface Todo {
  _id: string;
  title: string;
  description?: string;
  category: string;
  status: 'pending' | 'completed';
  dueDate?: string | null;
  dueTime?: string | null;
  isOverdue?: boolean;
  userId?: string | { _id: string; name: string; email: string };
}

interface TodoCardProps {
  todo: Todo;
  onUpdate: (updatedTodo: Todo) => void;
  onDelete: (todoId: string) => void;
  isAdminView?: boolean;
}

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  Education: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  Sports: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  Work: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  Personal: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  Other: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
};

function formatDueDate(dueDate: string | null | undefined, dueTime: string | null | undefined): string {
  if (!dueDate) return '';
  const dateStr = dueDate.slice(0, 10) + (dueTime ? 'T' + dueTime : 'T23:59');
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateStr));
}

function isToday(dueDate: string | null | undefined): boolean {
  if (!dueDate) return false;
  const datePart = dueDate.slice(0, 10);
  return new Date(datePart + 'T00:00').toDateString() === new Date().toDateString();
}

export default function TodoCard({ todo, onUpdate, onDelete, isAdminView = false }: TodoCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const apiPrefix = isAdminView ? '/api/admin/todos' : '/api/todos';
  const colors = categoryColors[todo.category] || categoryColors.Other;

  const handleToggleStatus = async () => {
    if (isToggling) return;
    setIsToggling(true);
    const newStatus = todo.status === 'pending' ? 'completed' : 'pending';
    try {
      const res = await fetch(`${apiPrefix}/${todo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        throw new Error('Failed to update status');
      }
      const updated = await res.json();
      onUpdate(updated);
    } catch (error) {
      console.error(error);
      alert('Error updating status');
    } finally {
      setIsToggling(false);
    }
  };

  const handleEditSubmit = async (formData: {
    title: string;
    description: string;
    category: string;
    dueDate: string | null;
    dueTime: string | null;
  }) => {
    try {
      const res = await fetch(`${apiPrefix}/${todo._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update todo');
      }
      const updated = await res.json();
      onUpdate(updated);
      setIsEditing(false);
    } catch (error: any) {
      alert(error.message || 'Error updating todo');
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this todo?')) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`${apiPrefix}/${todo._id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete todo');
      }
      onDelete(todo._id);
    } catch (error) {
      console.error(error);
      alert('Error deleting todo');
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm transition-all duration-200">
        <h3 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">
          Edit Todo
        </h3>
        <TodoForm
          initialData={{
            title: todo.title,
            description: todo.description,
            category: todo.category,
            dueDate: todo.dueDate,
            dueTime: todo.dueTime,
          }}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditing(false)}
          submitText="Update"
        />
      </div>
    );
  }

  const isCompleted = todo.status === 'completed';

  return (
    <div
      className={`bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 flex items-start gap-4 ${isCompleted ? 'bg-gray-50/50 border-gray-200' : ''
        }`}
    >
      {/* Custom Checkbox Status Toggle */}
      <button
        onClick={handleToggleStatus}
        disabled={isToggling}
        className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isCompleted
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-gray-300 hover:border-indigo-500 bg-white'
          } disabled:opacity-50`}
        aria-label={isCompleted ? 'Mark as pending' : 'Mark as completed'}
      >
        {isCompleted && (
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
        )}
      </button>

      {/* Todo Contents */}
      <div className="flex-grow min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span
            className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md border ${colors.bg} ${colors.text} ${colors.border}`}
          >
            {todo.category}
          </span>
          {isAdminView && todo.userId && typeof todo.userId === 'object' && (
            <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md border border-indigo-200 bg-indigo-50 text-indigo-700">
              Owner: {todo.userId.name} ({todo.userId.email})
            </span>
          )}
        </div>

        <h3
          className={`text-lg font-semibold text-gray-900 break-words leading-snug ${isCompleted ? 'line-through text-gray-400 font-medium' : ''
            }`}
        >
          {todo.title}
        </h3>

        {todo.description && (
          <p
            className={`mt-1 text-sm text-gray-500 whitespace-pre-wrap break-words ${isCompleted ? 'line-through text-gray-400' : ''
              }`}
          >
            {todo.description}
          </p>
        )}

        {todo.dueDate && (
          <div className="flex items-center gap-2 mt-2 text-sm">
            <span className="text-gray-500">
              {formatDueDate(todo.dueDate, todo.dueTime)}
            </span>
            {todo.isOverdue && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                Overdue
              </span>
            )}
            {!todo.isOverdue && isToday(todo.dueDate) && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                Due today
              </span>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
          title="Edit Todo"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            ></path>
          </svg>
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
          title="Delete Todo"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            ></path>
          </svg>
        </button>
      </div>
    </div>
  );
}
