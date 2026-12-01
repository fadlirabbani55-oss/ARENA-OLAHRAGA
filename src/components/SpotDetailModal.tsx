import { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, MessageSquare, Trash2, X } from 'lucide-react';
import { SportsSpot } from '../types/sports';
import { VenueImage } from './VenueImage';

interface SpotDetailModalProps {
  spot: SportsSpot | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onDeleteCustomSpot: (id: string) => void;
  onAskAssistant?: (spot: SportsSpot) => void;
}

export function SpotDetailModal({
  spot,
  isSaved,
  onClose,
  onToggleSave,
  onDeleteCustomSpot,
  onAskAssistant,
}: SpotDetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!spot) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spot, onClose]);

  if (!spot) return null;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${spot.nama}, ${spot.lokasi}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-52 sm:h-60 bg-slate-100 shrink-0 border-b border-slate-200">
          <VenueImage
            src={spot.imageUrl}
            alt={`${spot.nama} — foto tempat olahraga`}
            title={spot.nama}
            category={spot.jenis}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail tempat"
            className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-lg bg-white/95 text-slate-800 hover:bg-white border border-slate-200 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-700">{spot.jenis}</span>
              <span aria-hidden="true">·</span>
              <span>{spot.kecamatan}</span>
              {spot.isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Ditambahkan oleh Anda</span>
                </>
              )}
            </div>
            <h2
              id="detail-modal-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
            >
              {spot.nama}
            </h2>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-600">{spot.lokasi}</p>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Alamat Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin Alamat</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Biaya Akses</dt>
              <dd
                className={`mt-1 font-mono-tabular font-semibold ${
                  spot.isGratis ? 'text-emerald-700' : 'text-slate-900'
                }`}
              >
                {spot.biaya}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Jam Operasional</dt>
              <dd className="mt-1 font-mono-tabular font-medium text-slate-900">
                {spot.jamOperasional}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Waktu Paling Ramai</dt>
              <dd className="mt-1 font-medium text-slate-900">{spot.waktuRamai}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Pencahayaan Malam</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {spot.pencahayaanMalam
                  ? 'Tersedia lampu penerangan malam'
                  : 'Tidak ada lampu malam (siang & sore)'}
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 mb-2">Daftar Fasilitas</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-800">
              {spot.fasilitas.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-700 rounded-xs shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-3.5">
            <p className="text-xs font-semibold text-amber-900">Catatan Lokal</p>
            <p className="mt-1 text-sm text-amber-800 leading-relaxed">{spot.catatanUnik}</p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(spot.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-blue-700 text-white border-blue-700 hover:bg-blue-800'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isSaved ? 'fill-white text-white' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Tersimpan di Pilihan' : 'Simpan Tempat'}</span>
            </button>

            {onAskAssistant && (
              <button
                type="button"
                onClick={() => {
                  onAskAssistant(spot);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tanya Asisten</span>
              </button>
            )}

            {spot.isCustom && (
              <button
                type="button"
                onClick={() => {
                  onDeleteCustomSpot(spot.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
