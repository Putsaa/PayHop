import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const reportSchema = z.object({
  edgeId: z.string().min(1),
  suggestedFee: z.number().int().min(0).max(100000),
  note: z.string().min(5, 'Catatan minimal 5 karakter.').max(240),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Input laporan tidak valid.' },
        { status: 400 }
      );
    }

    // Sementara log ke terminal dev (nanti diganti insert ke fee_reports Supabase)
    console.log('[PayHop Fee Report]', parsed.data);

    return NextResponse.json({ ok: true, status: 'pending' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Format JSON tidak valid.' }, { status: 400 });
  }
}