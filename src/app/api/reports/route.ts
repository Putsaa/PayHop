import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDailyClientHash, getTodayIsoDate } from '@/lib/rate-limit';
import { createServiceSupabaseClient } from '@/lib/supabase/server';

const reportSchema = z.object({
  edgeId: z.string().uuid('ID rute tidak valid.'),
  suggestedFee: z.number().int().min(0).max(100000),
  note: z.string().trim().min(5, 'Catatan minimal 5 karakter.').max(240),
});

const MAX_REPORTS_PER_DAY = 5;

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Format data laporan tidak valid.' },
        { status: 400 }
      );
    }

    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Input laporan tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = createServiceSupabaseClient();
    const reporterHash = getDailyClientHash(request);
    const todayStart = `${getTodayIsoDate()}T00:00:00.000Z`;

    const { count, error: countError } = await supabase
      .from('fee_reports')
      .select('id', { count: 'exact', head: true })
      .eq('reporter_hash', reporterHash)
      .gte('created_at', todayStart);

    if (countError) {
      console.error('[PayHop] Gagal cek limit laporan:', countError);
      return NextResponse.json(
        { error: 'Gagal memproses laporan.' },
        { status: 500 }
      );
    }

    if ((count ?? 0) >= MAX_REPORTS_PER_DAY) {
      return NextResponse.json(
        { error: 'Batas laporan harian tercapai. Coba lagi besok.' },
        { status: 429 }
      );
    }

    const { error: insertError } = await supabase.from('fee_reports').insert({
      edge_id: parsed.data.edgeId,
      suggested_fee: parsed.data.suggestedFee,
      note: parsed.data.note,
      reporter_hash: reporterHash,
      status: 'pending',
    });

    if (insertError) {
      console.error('[PayHop] Gagal simpan laporan:', insertError);
      return NextResponse.json(
        { error: 'Gagal menyimpan laporan.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, status: 'pending' }, { status: 201 });
  } catch (err) {
    console.error('[PayHop] Error /api/reports:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses permintaan.' },
      { status: 500 }
    );
  }
}
