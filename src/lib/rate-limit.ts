import { createHash } from 'crypto';
import type { NextRequest } from 'next/server';

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDailyClientHash(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';
  const ua = request.headers.get('user-agent') ?? 'unknown';
  const today = getTodayIsoDate();
  const salt = process.env.HASH_SALT ?? 'payhop-dev-salt';

  return createHash('sha256')
    .update(`${today}:${ip}:${ua}:${salt}`)
    .digest('hex');
}