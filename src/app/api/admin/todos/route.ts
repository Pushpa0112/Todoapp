import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Todo from '@/models/Todo';
import User from '@/models/User';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const filterUserId = searchParams.get('userId');

    const filterObject: any = {};
    if (category && category !== 'All') {
      filterObject.category = category;
    }
    if (status && status !== 'All') {
      filterObject.status = status;
    }
    if (filterUserId && filterUserId !== 'All') {
      filterObject.userId = filterUserId;
    }

    const todos = await Todo.find(filterObject)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return NextResponse.json(todos, { status: 200 });
  } catch (error: any) {
    console.error('Admin GET todos error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
