'use client';

import { useEffect, useId, useState } from 'react';
import { ArrowRight, Check, Flag, ThumbsUp, X } from 'lucide-react';
import { formatRupiah } from '@/lib/provider-meta';
import type { RouteHop } from '@/types/database';
import { ProviderLogo } from './ProviderLogo';

interface VerifyBarProps {
  hops: RouteHop[];
  onVerified?: (lastVerifiedAt: string) => void;
}

const NOTE_PRESETS = [
  'Kuota gratis bulanan sudah berubah atau dibatasi',
  'Biaya admin berubah saat saya coba transfer hari ini',
  'Syarat nominal minimal gratis sudah berubah',
];

export function VerifyBar({ hops, onVerified }: VerifyBarProps) {
  const feeInputId = useId();
  const noteInputId = useId();

  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [voteMsg, setVoteMsg] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);

  const [showReport, setShowReport] = useState(false);
  const [selectedEdgeId, setSelectedEdgeId] = useState(hops[0]?.edge.id ?? '');
  const [suggestedFee, setSuggestedFee] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape' && showReport) {
        setShowReport(false);
      }
    }
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showReport]);

  async function handleVerify() {
    if (voted || voting || hops.length === 0) return;
    setVoting(true);
    setVoteMsg(null);
    setVoteError(null);

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          edgeIds: hops.map((h) => h.edge.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVoteError(data.error ?? 'Gagal mencatat verifikasi.');
        return;
      }
      setVoted(true);
      setVoteMsg('Tercatat masih sesuai');
      if (typeof data.lastVerifiedAt === 'string' && onVerified) {
        onVerified(data.lastVerifiedAt);
      }
    } catch {
      setVoteError('Koneksi terputus. Coba lagi.');
    } finally {
      setVoting(false);
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setReportError(null);
    setReportMsg(null);

    const cleaned = suggestedFee.replace(/\D/g, '');
    const parsedFee = cleaned ? Number(cleaned) : 0;

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          edgeId: selectedEdgeId,
          suggestedFee: Number.isNaN(parsedFee) ? 0 : parsedFee,
          note: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReportError(data.error ?? 'Gagal mengirim laporan.');
        return;
      }
      setReportMsg('Laporan masuk antrean pengecekan. Terima kasih.');
      setSuggestedFee('');
      setNote('');
    } catch {
      setReportError('Koneksi terputus. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  const parsedFeePreview = suggestedFee.replace(/\D/g, '');
  const feeDisplay = parsedFeePreview
    ? Number(parsedFeePreview).toLocaleString('id-ID')
    : '';

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={handleVerify}
          disabled={voted || voting}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
            voted
              ? 'bg-emerald-50 text-emerald-700'
              : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
          }`}
        >
          {voted ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{voting ? 'Menyimpan...' : voteMsg ?? 'Tarif masih sesuai'}</span>
        </button>

        <button
          type="button"
          aria-expanded={showReport}
          onClick={() => {
            setShowReport((prev) => !prev);
            setReportMsg(null);
            setReportError(null);
          }}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F172A]"
        >
          {showReport ? (
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{showReport ? 'Tutup laporan' : 'Lapor perubahan'}</span>
        </button>

        {voteError && (
          <span role="alert" className="text-xs font-medium text-red-700">
            {voteError}
          </span>
        )}
      </div>

      {showReport && (
        <form
          onSubmit={handleReportSubmit}
          className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs"
        >
          <p className="font-semibold text-[#0F172A]">
            Laporkan perubahan tarif rute ini
          </p>

          {hops.length > 1 && (
            <fieldset className="space-y-1.5">
              <legend className="font-semibold text-slate-700">
                Pilih tahap yang berubah
              </legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {hops.map((hop, idx) => {
                  const selected = selectedEdgeId === hop.edge.id;
                  return (
                    <button
                      key={hop.edge.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedEdgeId(hop.edge.id)}
                      className={`flex min-h-[44px] flex-col items-start gap-1 rounded-lg px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'bg-[#FFF5F2] text-[#0F172A] ring-2 ring-[#C23B15]/40'
                          : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <span>Tahap {idx + 1}:</span>
                        <ProviderLogo provider={hop.from} size="xs" />
                        <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        <ProviderLogo provider={hop.to} size="xs" />
                      </span>
                      <span className="text-[11px] text-slate-600">
                        {hop.edge.method} ({formatRupiah(hop.edge.fee_amount)})
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[170px_1fr]">
            <div className="space-y-1">
              <label htmlFor={feeInputId} className="block font-semibold text-slate-700">
                Tarif baru (Rp)
              </label>
              <div className="relative flex min-h-[44px] items-center rounded-lg bg-white px-2.5 focus-within:ring-2 focus-within:ring-[#F9572A]/35">
                <span className="mr-1.5 text-xs font-semibold text-slate-500">Rp</span>
                <input
                  id={feeInputId}
                  type="text"
                  inputMode="numeric"
                  required
                  value={feeDisplay}
                  onChange={(e) => setSuggestedFee(e.target.value.replace(/\D/g, ''))}
                  placeholder="0"
                  className="h-10 w-full min-w-0 bg-transparent text-xs font-semibold text-[#0F172A] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor={noteInputId} className="block font-semibold text-slate-700">
                Catatan singkat
              </label>
              <input
                id={noteInputId}
                type="text"
                required
                minLength={5}
                maxLength={240}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Sekarang kena Rp1.000 per Desember 2026"
                className="h-[44px] w-full rounded-lg bg-white px-3 text-xs text-[#0F172A] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#F9572A]/35"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">Isian cepat:</span>
            {NOTE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNote(preset)}
                className="rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-[#0F172A]"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div aria-live="polite">
              {reportError && (
                <span role="alert" className="font-medium text-red-700">
                  {reportError}
                </span>
              )}
              {reportMsg && (
                <span className="font-semibold text-emerald-700">{reportMsg}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0F172A] px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? 'Mengirim...' : 'Kirim laporan'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
