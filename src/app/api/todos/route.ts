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

    const query: any = { userId };
    if (category && category !== 'All') {
      query.category = category;
    }

    const todos = await Todo.find(query).sort({ createdAt: -1 });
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
    const { title, description, category } = body;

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

    const todo = await Todo.create({
      title: title.trim(),
      description: description?.trim() || '',
      category,
      userId,
      status: 'pending',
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
