import { NextRequest, NextResponse } from 'next/server';
import { MOCK_EDGES, MOCK_PROVIDERS } from '@/lib/mock-data';
import { findTransferRoutes } from '@/lib/route-engine';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from')?.toLowerCase() ?? '';
  const to = searchParams.get('to')?.toLowerCase() ?? '';
  const amountParam = searchParams.get('amount');
  const ownedParam = searchParams.get('owned');

  if (!from || !to) {
    return NextResponse.json(
      { error: 'Parameter "from" dan "to" wajib diisi.' },
      { status: 400 }
    );
  }

  const amount = amountParam ? Number(amountParam) : undefined;
  const ownedProviderSlugs = ownedParam
    ? ownedParam.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    : undefined;

  const routes = findTransferRoutes({
    fromSlug: from,
    toSlug: to,
    providers: MOCK_PROVIDERS,
    edges: MOCK_EDGES,
    amount: amount && !Number.isNaN(amount) ? amount : undefined,
    ownedProviderSlugs,
  });

  return NextResponse.json({
    from,
    to,
    count: routes.length,
    routes,
  });
}