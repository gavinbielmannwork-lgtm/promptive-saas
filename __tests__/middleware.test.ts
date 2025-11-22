import { middleware } from '@/middleware';
import { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { db } from '@/lib/db';

jest.mock('next-auth/jwt');
jest.mock('@/lib/db');

const mockedGetToken = getToken as jest.Mock;
const mockedDbUserFindUnique = db.user.findUnique as jest.Mock;

describe('Middleware', () => {
  it('should redirect unauthenticated users from /app to /login', async () => {
    mockedGetToken.mockResolvedValue(null);
    const req = new NextRequest('http://localhost:3000/app');
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/login');
  });

  it('should allow authenticated users to access /app', async () => {
    mockedGetToken.mockResolvedValue({ sub: 'user123' });
    const req = new NextRequest('http://localhost:3000/app');
    const res = await middleware(req);
    expect(res.status).toBe(200);
  });
  
  it('should redirect non-admin users from /admin', async () => {
    mockedGetToken.mockResolvedValue({ sub: 'user123' });
    mockedDbUserFindUnique.mockResolvedValue({ id: 'user123', role: 'USER' });
    const req = new NextRequest('http://localhost:3000/admin');
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('http://localhost:3000/app');
  });
  
  it('should allow admin users to access /admin', async () => {
    mockedGetToken.mockResolvedValue({ sub: 'admin123' });
    mockedDbUserFindUnique.mockResolvedValue({ id: 'admin123', role: 'ADMIN' });
    const req = new NextRequest('http://localhost:3000/admin');
    const res = await middleware(req);
    expect(res.status).toBe(200);
  });
});