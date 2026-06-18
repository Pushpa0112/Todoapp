'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import TodoForm from '@/components/TodoForm';

export default function NewTodoPage() {
  const router = useRouter();

  const handleFormSubmit = async (formData: {
    title: string;
    description: string;
    category: string;
    dueDate: string | null;
    dueTime: string | null;
  }) => {
    const res = await fetch('/api/todos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to create todo');
    }

    router.push('/todos');
    router.refresh();
  };

  const handleCancel = () => {
    router.push('/todos');
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 flex justify-center">
      <div className="w-full max-w-xl bg-white border border-gray-200 rounded-2xl shadow-xl p-8 h-fit space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-950 hover:bg-gray-100 rounded-xl transition cursor-pointer"
            title="Go back"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              ></path>
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create New Task</h1>
            <p className="text-gray-500 text-sm">Add details to keep track of your new goal.</p>
          </div>
        </div>

        <div className="pt-2">
          <TodoForm onSubmit={handleFormSubmit} onCancel={handleCancel} submitText="Create Task" />
        </div>
      </div>
    </main>
  );
}
