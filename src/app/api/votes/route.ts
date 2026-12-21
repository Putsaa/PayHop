import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const voteSchema = z.object({
  edgeIds: z.array(z.string().min(1)).min(1).max(2),
});

// Penyimpanan sementara di memori server (nanti diganti tabel route_votes Supabase)
const votedToday = new Set<string>();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = voteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' },
        { status: 400 }
      );
    }

    const ip = request.headers.get('x-forwarded-for') ?? 'local';
    const today = new Date().toISOString().slice(0, 10);

    for (const edgeId of parsed.data.edgeIds) {
      const key = `${today}:${ip}:${edgeId}`;
      votedToday.add(key);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Format JSON tidak valid.' }, { status: 400 });
  }
}