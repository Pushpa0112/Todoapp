import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Todo from '@/models/Todo';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { title, description, category, status, dueDate, dueTime } = body;

    const todo = await Todo.findById(id);
    if (!todo) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    // Verify ownership
    if (todo.userId.toString() !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Apply updates
    if (title !== undefined) {
      if (!title.trim()) {
        return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
      }
      todo.title = title.trim();
    }
    if (description !== undefined) {
      todo.description = description.trim();
    }
    if (category !== undefined) {
      const validCategories = ['Education', 'Sports', 'Work', 'Personal', 'Other'];
      if (!validCategories.includes(category)) {
        return NextResponse.json(
          { error: `Invalid category. Must be one of: ${validCategories.join(', ')}` },
          { status: 400 }
        );
      }
      todo.category = category;
    }
    if (status !== undefined) {
      if (status !== 'pending' && status !== 'completed') {
        return NextResponse.json(
          { error: 'Status must be pending or completed' },
          { status: 400 }
        );
      }
      todo.status = status;
    }
    if (dueDate !== undefined) {
      if (dueDate && isNaN(Date.parse(dueDate))) {
        return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
      }
      todo.dueDate = dueDate || null;
    }
    if (dueTime !== undefined) {
      if (dueTime && !/^\d{2}:\d{2}$/.test(dueTime)) {
        return NextResponse.json({ error: 'Invalid time format. Use HH:mm' }, { status: 400 });
      }
      todo.dueTime = dueTime || null;
    }

    await todo.save();
    return NextResponse.json(todo, { status: 200 });
  } catch (error: any) {
    console.error('PUT todo error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
    }

    const { id } = await params;

    const todo = await Todo.findById(id);
    if (!todo) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }

    // Verify ownership
    if (todo.userId.toString() !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await todo.deleteOne();
    return NextResponse.json({ message: 'Todo deleted successfully' }, { status: 200 });
  } catch (error: any) {
    console.error('DELETE todo error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
