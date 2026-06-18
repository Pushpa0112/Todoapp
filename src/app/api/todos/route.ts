import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Todo from '@/models/Todo';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const sortBy = searchParams.get('sortBy');
    const overdue = searchParams.get('overdue');

    const query: any = { userId };
    if (category && category !== 'All') {
      query.category = category;
    }
    if (overdue === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $ne: 'completed' };
    }

    let queryExec = Todo.find(query);
    if (sortBy === 'dueDate') {
      queryExec = queryExec.sort({ dueDate: 1 });
    } else {
      queryExec = queryExec.sort({ createdAt: -1 });
    }

    const todos = await queryExec;
    return NextResponse.json(todos, { status: 200 });
  } catch (error: any) {
    console.error('GET todos error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { title, description, category, dueDate, dueTime } = body;

    if (!title || !category) {
      return NextResponse.json(
        { error: 'Title and category are required' },
        { status: 400 }
      );
    }

    const validCategories = ['Education', 'Sports', 'Work', 'Personal', 'Other'];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: `Invalid category. Must be one of: ${validCategories.join(', ')}` },
        { status: 400 }
      );
    }

    if (dueDate && isNaN(Date.parse(dueDate))) {
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
    }
    if (dueTime && !/^\d{2}:\d{2}$/.test(dueTime)) {
      return NextResponse.json({ error: 'Invalid time format. Use HH:mm' }, { status: 400 });
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description?.trim() || '',
      category,
      userId,
      status: 'pending',
      dueDate: dueDate || null,
      dueTime: dueTime || null,
    });

    return NextResponse.json(todo, { status: 201 });
  } catch (error: any) {
    console.error('POST todos error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
