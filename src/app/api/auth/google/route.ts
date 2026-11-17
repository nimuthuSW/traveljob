import { NextRequest, NextResponse } from 'next/server';
import {
  loginWithGoogleProfile,
  listUsers,
  updateUserRole,
  UserRole,
} from '@/lib/auth-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, fullName, googleSub, role, phone } = body;

    if (!email || !fullName) {
      return NextResponse.json(
        { error: 'Google account email and fullName are required.' },
        { status: 400 }
      );
    }

    const user = loginWithGoogleProfile({
      email,
      fullName,
      googleSub,
      role,
      phone,
    });

    return NextResponse.json({ user });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google Sign-In failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET() {
  const users = listUsers();
  return NextResponse.json({ users });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, role } = body;
    if (!email || !role) {
      return NextResponse.json({ error: 'email and role are required' }, { status: 400 });
    }
    const updated = updateUserRole(email, role as UserRole);
    if (!updated) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update role' }, { status: 400 });
  }
}
