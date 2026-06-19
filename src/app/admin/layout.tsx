'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = useState('Admin');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.role !== 'admin') {
            router.push('/todos');
          } else {
            setAdminName(data.name);
          }
        } else {
          router.push('/login');
        }
      } catch (err) {
        console.error('Error in admin auth check:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-gray-900">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Brand */}
        <div className="p-6 border-b border-gray-200 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
            A
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-none">Admin Panel</h1>
            <span className="text-xs text-gray-500 font-medium">TaskFlow System</span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-4 my-4 bg-slate-50 border border-gray-200 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-semibold uppercase">
            {adminName.substring(0, 2)}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-gray-900 truncate">{adminName}</h4>
            <span className="text-xs text-indigo-600 font-medium uppercase tracking-wider">System Admin</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-grow px-4 space-y-1">
          <Link
            href="/admin/todos"
            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-xl transition ${
              pathname === '/admin/todos'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            📋 All Todos
          </Link>
          <Link
            href="/admin/users"
            className={`flex items-center gap-3 px-4 py-2.5 text-sm font-semibold rounded-xl transition ${
              pathname === '/admin/users'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-gray-600 hover:text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            👥 All Users
          </Link>
        </nav>

        {/* Back Link */}
        <div className="p-4 border-t border-gray-200">
          <Link
            href="/todos"
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl border border-gray-200 transition"
          >
            ← Back to App
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-6 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
