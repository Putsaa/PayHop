import { NextRequest, NextResponse } from 'next/server';
import { getActiveCatalog } from '@/lib/catalog';
import { findTransferRoutes } from '@/lib/route-engine';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from')?.toLowerCase().trim() ?? '';
  const to = searchParams.get('to')?.toLowerCase().trim() ?? '';
  const amountParam = searchParams.get('amount');
  const ownedParam = searchParams.get('owned');

  if (!from || !to) {
    return NextResponse.json(
      { error: 'Parameter "from" dan "to" wajib diisi.' },
      { status: 400 }
    );
  }

  let amount: number | undefined;
  if (amountParam !== null && amountParam !== '') {
    const parsedAmount = Number(amountParam);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      return NextResponse.json(
        { error: 'Parameter "amount" harus berupa angka positif.' },
        { status: 400 }
      );
    }
    amount = parsedAmount;
  }

  const ownedProviderSlugs = ownedParam
    ? ownedParam
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : undefined;

  try {
    const { providers, edges, fetchedAt } = await getActiveCatalog();

    const routes = findTransferRoutes({
      fromSlug: from,
      toSlug: to,
      providers,
      edges,
      amount,
      ownedProviderSlugs,
    });

    return NextResponse.json({
      from,
      to,
      source: 'supabase',
      fetchedAt,
      count: routes.length,
      routes,
    });
  } catch (err) {
    console.error('[PayHop] Error /api/routes:', err);
    return NextResponse.json(
      { error: 'Gagal memuat data rute dari server. Coba beberapa saat lagi.' },
      { status: 503 }
    );
  }
}
