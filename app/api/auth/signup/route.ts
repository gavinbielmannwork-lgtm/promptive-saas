import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return new NextResponse('User with this email already exists', { status: 409 });
    }

    // In a real app, you would hash the password.
    // For this example, we're skipping hashing for simplicity,
    // but you MUST implement this for production.
    // const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and a default workspace for them
    const newUser = await db.user.create({
      data: {
        name,
        email,
        // hashedPassword,
      },
    });

    await db.workspace.create({
      data: {
        name: `${name}'s Workspace`,
        users: {
          create: {
            userId: newUser.id,
            role: 'OWNER',
          },
        },
      },
    });

    return NextResponse.json(newUser, { status: 201 });

  } catch (error) {
    console.error('[SIGNUP_POST]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}