import type { Provider, RouteOption, TransferEdge } from '@/types/database';

interface FindRoutesInput {
  fromSlug: string;
  toSlug: string;
  providers: Provider[];
  edges: TransferEdge[];
  amount?: number;
  ownedProviderSlugs?: string[];
}

function isEdgeEligible(edge: TransferEdge, amount?: number): boolean {
  if (!edge.is_active) return false;
  if (amount === undefined || amount <= 0) return true;
  if (amount < edge.min_amount) return false;
  if (edge.max_amount !== null && amount > edge.max_amount) return false;
  return true;
}

export function findTransferRoutes({
  fromSlug,
  toSlug,
  providers,
  edges,
  amount,
  ownedProviderSlugs,
}: FindRoutesInput): RouteOption[] {
  if (fromSlug === toSlug) return [];

  const providerBySlug = new Map(providers.map((p) => [p.slug, p]));
  const providerById = new Map(providers.map((p) => [p.id, p]));

  const fromProvider = providerBySlug.get(fromSlug);
  const toProvider = providerBySlug.get(toSlug);
  if (!fromProvider || !toProvider) return [];

  const ownedSet =
    ownedProviderSlugs && ownedProviderSlugs.length > 0
      ? new Set(ownedProviderSlugs)
      : null;

  const outgoing = new Map<string, TransferEdge[]>();
  for (const edge of edges) {
    if (!isEdgeEligible(edge, amount)) continue;
    const list = outgoing.get(edge.from_provider_id) ?? [];
    list.push(edge);
    outgoing.set(edge.from_provider_id, list);
  }

  // 1. Jalur langsung (1-Hop: A -> B)
  const directRoutes: RouteOption[] = [];
  const fromEdges = outgoing.get(fromProvider.id) ?? [];

  for (const edge of fromEdges) {
    if (edge.to_provider_id !== toProvider.id) continue;

    directRoutes.push({
      id: `direct-${edge.id}`,
      type: 'direct',
      badge: 'alternative',
      hops: [{ edge, from: fromProvider, to: toProvider }],
      bridgeProvider: null,
      totalFee: edge.fee_amount,
      savingsVsDirect: 0,
      lastVerifiedAt: edge.last_verified_at,
    });
  }

  directRoutes.sort((a, b) => a.totalFee - b.totalFee);
  const cheapestDirectFee =
    directRoutes.length > 0 ? directRoutes[0].totalFee : null;

  // 2. Jalur 1 perantara (2-Hop: A -> X -> B)
  const bestByBridge = new Map<string, RouteOption>();

  for (const firstEdge of fromEdges) {
    const bridgeId = firstEdge.to_provider_id;
    if (bridgeId === fromProvider.id || bridgeId === toProvider.id) continue;

    const bridgeProvider = providerById.get(bridgeId);
    if (!bridgeProvider || !bridgeProvider.is_active) continue;

    if (ownedSet && !ownedSet.has(bridgeProvider.slug)) continue;

    const secondEdges = outgoing.get(bridgeId) ?? [];
    for (const secondEdge of secondEdges) {
      if (secondEdge.to_provider_id !== toProvider.id) continue;

      const totalFee = firstEdge.fee_amount + secondEdge.fee_amount;

      if (cheapestDirectFee !== null && totalFee >= cheapestDirectFee) {
        continue;
      }

      const existing = bestByBridge.get(bridgeId);
      if (existing && existing.totalFee <= totalFee) continue;

      const oldestVerified =
        firstEdge.last_verified_at < secondEdge.last_verified_at
          ? firstEdge.last_verified_at
          : secondEdge.last_verified_at;

      bestByBridge.set(bridgeId, {
        id: `twohop-${firstEdge.id}-${secondEdge.id}`,
        type: 'two_hop',
        badge: 'alternative',
        hops: [
          { edge: firstEdge, from: fromProvider, to: bridgeProvider },
          { edge: secondEdge, from: bridgeProvider, to: toProvider },
        ],
        bridgeProvider,
        totalFee,
        savingsVsDirect:
          cheapestDirectFee !== null ? cheapestDirectFee - totalFee : 0,
        lastVerifiedAt: oldestVerified,
      });
    }
  }

  // 3. Urutkan: termurah -> langkah tersedikit -> verifikasi terbaru
  const allRoutes = [...directRoutes, ...bestByBridge.values()].sort((a, b) => {
    if (a.totalFee !== b.totalFee) return a.totalFee - b.totalFee;
    if (a.hops.length !== b.hops.length) return a.hops.length - b.hops.length;
    return b.lastVerifiedAt.localeCompare(a.lastVerifiedAt);
  });

  if (allRoutes.length > 0) {
    allRoutes[0].badge = 'cheapest';
  }

  const bestDirect = allRoutes.find((r) => r.type === 'direct');
  if (bestDirect && bestDirect.badge !== 'cheapest') {
    bestDirect.badge = 'fastest';
  }

  return allRoutes;
}