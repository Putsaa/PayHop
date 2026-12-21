import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDailyClientHash, getTodayIsoDate } from '@/lib/rate-limit';
import { createServiceSupabaseClient } from '@/lib/supabase/server';

const voteSchema = z.object({
  edgeIds: z.array(z.string().uuid('ID rute tidak valid.')).min(1).max(2),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400 }
      );
    }

    const parsed = voteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = createServiceSupabaseClient();
    const voterHash = getDailyClientHash(request);
    const voteDate = getTodayIsoDate();
    const nowIso = new Date().toISOString();

    const rows = parsed.data.edgeIds.map((edgeId) => ({
      edge_id: edgeId,
      voter_hash: voterHash,
      vote_date: voteDate,
    }));

    const { error: insertError } = await supabase
      .from('route_votes')
      .upsert(rows, {
        onConflict: 'edge_id,voter_hash,vote_date',
        ignoreDuplicates: true,
      });

    if (insertError) {
      console.error('[PayHop] Gagal simpan vote:', insertError);
      return NextResponse.json(
        { error: 'Gagal menyimpan verifikasi.' },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabase
      .from('transfer_edges')
      .update({ last_verified_at: nowIso })
      .in('id', parsed.data.edgeIds);

    if (updateError) {
      console.error('[PayHop] Gagal perbarui last_verified_at:', updateError);
    }

    revalidateTag('catalog', 'max');

    return NextResponse.json({
      ok: true,
      edgeIds: parsed.data.edgeIds,
      lastVerifiedAt: nowIso,
    });
  } catch (err) {
    console.error('[PayHop] Error /api/votes:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses permintaan.' },
      { status: 500 }
    );
  }
}
