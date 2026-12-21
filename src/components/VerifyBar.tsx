'use client';

import { useState } from 'react';
import type { RouteHop } from '@/types/database';

interface VerifyBarProps {
  hops: RouteHop[];
}

export function VerifyBar({ hops }: VerifyBarProps) {
  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);
  const [voteMsg, setVoteMsg] = useState<string | null>(null);

  const [showReport, setShowReport] = useState(false);
  const [selectedEdgeId, setSelectedEdgeId] = useState(hops[0]?.edge.id ?? '');
  const [suggestedFee, setSuggestedFee] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  async function handleVerify() {
    if (voted || voting || hops.length === 0) return;
    setVoting(true);
    setVoteMsg(null);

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
        setVoteMsg(data.error ?? 'Gagal mencatat verifikasi.');
        return;
      }
      setVoted(true);
      setVoteMsg('Tercatat sesuai');
    } catch {
      setVoteMsg('Koneksi terputus.');
    } finally {
      setVoting(false);
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setReportError(null);
    setReportMsg(null);

    const parsedFee = Number(suggestedFee.replace(/\D/g, ''));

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
      setReportMsg('Laporan diterima untuk dicek.');
      setSuggestedFee('');
      setNote('');
    } catch {
      setReportError('Koneksi terputus.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleVerify}
          disabled={voted || voting}
          className={`transition-colors cursor-pointer ${
            voted
              ? 'font-medium text-emerald-700 cursor-default'
              : 'text-slate-500 hover:text-[#0F172A]'
          }`}
        >
          {voting ? 'Menyimpan...' : voteMsg ?? 'Tarif masih sesuai'}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowReport((prev) => !prev);
            setReportMsg(null);
            setReportError(null);
          }}
          className="text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          {showReport ? 'Batal' : 'Lapor perubahan'}
        </button>
      </div>

      {showReport && (
        <form
          onSubmit={handleReportSubmit}
          className="space-y-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs"
        >
          {hops.length > 1 && (
            <div className="space-y-1">
              <label className="block font-medium text-slate-700">
                Bagian yang berubah
              </label>
              <select
                value={selectedEdgeId}
                onChange={(e) => setSelectedEdgeId(e.target.value)}
                className="h-9 w-full rounded border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#F9572A] focus:outline-none"
              >
                {hops.map((hop, idx) => (
                    <option key={hop.edge.id} value={hop.edge.id}>
                        Tahap {idx + 1}: {hop.from.name} ke {hop.to.name} ({hop.edge.method})
                    </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_1fr]">
            <input
              type="text"
              inputMode="numeric"
              required
              value={suggestedFee}
              onChange={(e) => setSuggestedFee(e.target.value.replace(/\D/g, ''))}
              placeholder="Tarif baru (Rp)"
              className="h-9 rounded border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] tabular-nums focus:border-[#F9572A] focus:outline-none"
            />
            <input
              type="text"
              required
              minLength={5}
              maxLength={240}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Sekarang kena Rp1.000 per Desember"
              className="h-9 rounded border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#F9572A] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              {reportError && <span className="text-red-600">{reportError}</span>}
              {reportMsg && <span className="font-medium text-emerald-700">{reportMsg}</span>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-[#0F172A] px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Mengirim...' : 'Kirim laporan'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}