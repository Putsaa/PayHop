import { cacheLife, cacheTag } from 'next/cache';
import {
  createPublicSupabaseClient,
  hasSupabasePublicEnv,
} from '@/lib/supabase/server';
import type { Provider, TransferEdge } from '@/types/database';

export interface CatalogData {
  providers: Provider[];
  edges: TransferEdge[];
  fetchedAt: string;
}

export async function getActiveCatalog(): Promise<CatalogData> {
  'use cache';
  cacheTag('catalog');
  cacheLife('minutes');

  if (!hasSupabasePublicEnv()) {
    throw new Error(
      'Konfigurasi database PayHop (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) belum diatur.'
    );
  }

  const supabase = createPublicSupabaseClient();

  const [providersRes, edgesRes] = await Promise.all([
    supabase
      .from('providers')
      .select('id, slug, name, category, logo_url, is_active')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    supabase
      .from('transfer_edges')
      .select(
        'id, from_provider_id, to_provider_id, method, fee_amount, min_amount, max_amount, quota_note, steps, is_active, last_verified_at'
      )
      .eq('is_active', true),
  ]);

  if (providersRes.error) {
    console.error('[PayHop] Gagal memuat providers dari Supabase:', providersRes.error);
    throw new Error('Gagal memuat daftar bank dan e-wallet dari server.');
  }

  if (edgesRes.error) {
    console.error('[PayHop] Gagal memuat transfer_edges dari Supabase:', edgesRes.error);
    throw new Error('Gagal memuat data tarif rute transfer dari server.');
  }

  const providers: Provider[] = (providersRes.data ?? []) as Provider[];
  const edges: TransferEdge[] = (edgesRes.data ?? []).map((row) => ({
    ...row,
    steps: Array.isArray(row.steps) ? row.steps.map(String) : [],
  })) as TransferEdge[];

  return {
    providers,
    edges,
    fetchedAt: new Date().toISOString(),
  };
}
