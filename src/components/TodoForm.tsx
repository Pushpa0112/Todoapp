'use client';

import React, { useState } from 'react';

interface TodoFormProps {
  initialData?: {
    title: string;
    description?: string;
    category: string;
    dueDate?: string | null;
    dueTime?: string | null;
  };
  onSubmit: (data: {
    title: string;
    description: string;
    category: string;
    dueDate: string | null;
    dueTime: string | null;
  }) => Promise<void>;
  onCancel?: () => void;
  submitText?: string;
}

const categories = ['Education', 'Sports', 'Work', 'Personal', 'Other'];

export default function TodoForm({
  initialData,
  onSubmit,
  onCancel,
  submitText = 'Save',
}: TodoFormProps) {
  const todo = initialData;
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || 'Work');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    const formData = new FormData(e.currentTarget);
    const dueDate = formData.get('dueDate') as string;
    const dueTime = formData.get('dueTime') as string;

    setError('');
    setLoading(true);
    try {
      await onSubmit({
        title,
        description,
        category,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
      });
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Learn Next.js"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-900"
          required
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description (Optional)
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your todo..."
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-900"
        />
      </div>

      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-900"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat} className="text-gray-900">
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          Due date <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="date"
          name="dueDate"
          defaultValue={todo?.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 10) : ''}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-900 bg-white"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          Due time <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="time"
          name="dueTime"
          defaultValue={todo?.dueTime ?? ''}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-gray-900 bg-white"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 border border-transparent rounded-lg text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition shadow-md shadow-indigo-100 disabled:opacity-50 flex items-center justify-center min-w-[80px]"
        >
          {loading ? 'Saving...' : submitText}
        </button>
      </div>
    </form>
  );
}
