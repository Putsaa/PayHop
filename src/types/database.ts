export type ProviderCategory = 'bank' | 'digital_bank' | 'ewallet' | 'cash';

export interface Provider {
  id: string;
  slug: string;
  name: string;
  category: ProviderCategory;
  logo_url: string | null;
  is_active: boolean;
}

export interface TransferEdge {
  id: string;
  from_provider_id: string;
  to_provider_id: string;
  method: string;
  fee_amount: number;
  min_amount: number;
  max_amount: number | null;
  quota_note: string | null;
  steps: string[];
  is_active: boolean;
  last_verified_at: string;
}

export interface RouteHop {
  edge: TransferEdge;
  from: Provider;
  to: Provider;
}

export interface RouteOption {
  id: string;
  type: 'direct' | 'two_hop';
  badge: 'cheapest' | 'fastest' | 'alternative';
  hops: RouteHop[];
  bridgeProvider: Provider | null;
  totalFee: number;
  savingsVsDirect: number;
  lastVerifiedAt: string;
}