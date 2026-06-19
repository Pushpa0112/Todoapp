import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Todo from '@/models/Todo';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const userRole = request.headers.get('x-user-role');
    if (userRole !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const users = await User.find({}, 'name email role createdAt').sort({ createdAt: -1 });

    const usersWithTodoCounts = await Promise.all(
      users.map(async (user) => {
        const todoCount = await Todo.countDocuments({ userId: user._id });
        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          todoCount,
        };
      })
    );

    return NextResponse.json(usersWithTodoCounts, { status: 200 });
  } catch (error: any) {
    console.error('Admin GET users error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
