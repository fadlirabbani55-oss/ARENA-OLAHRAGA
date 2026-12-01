import { ArrowUpRight, Bookmark } from 'lucide-react';
import { SportsSpot } from '../types/sports';
import { VenueImage } from './VenueImage';

interface SpotCardProps {
  spot: SportsSpot;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelectSpot: (spot: SportsSpot) => void;
}

export function SpotCard({ spot, isSaved, onToggleSave, onSelectSpot }: SpotCardProps) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors duration-150">
      <div>
        <div className="aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-200">
          <VenueImage
            src={spot.imageUrl}
            alt={`${spot.nama} — fasilitas ${spot.jenis}`}
            title={spot.nama}
            category={spot.jenis}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
          />
        </div>

        <div className="p-5">
          {/* Clean unboxed typographic metadata (no pill enclosures) */}
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-semibold text-blue-700">{spot.jenis}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{spot.kecamatan}</span>
            </div>
            <span className="font-mono-tabular text-slate-500 shrink-0">
              {spot.jamOperasional}
            </span>
          </div>

          <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
            <button
              type="button"
              onClick={() => onSelectSpot(spot)}
              className="text-left hover:text-blue-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {spot.nama}
            </button>
          </h3>

          <p className="mt-1 text-sm text-slate-600">{spot.lokasi}</p>

          <dl className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-slate-500">Biaya Akses</dt>
              <dd
                className={`mt-0.5 font-mono-tabular font-medium ${
                  spot.isGratis ? 'text-emerald-700' : 'text-slate-900'
                }`}
              >
                {spot.biaya}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Pencahayaan Malam</dt>
              <dd className="mt-0.5 font-medium text-slate-800">
                {spot.pencahayaanMalam ? 'Tersedia lampu' : 'Siang & sore saja'}
              </dd>
            </div>
          </dl>

          {/* Clean unboxed facility list with typographic separators */}
          <div className="mt-3.5 pt-3.5 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-1">Fasilitas Utama</p>
            <p className="text-xs text-slate-700 leading-relaxed">
              {spot.fasilitas.join(' · ')}
            </p>
          </div>

          {/* Local tip container without thick left accent border */}
          <div className="mt-4 bg-amber-50/70 border border-amber-200/80 rounded-lg px-3.5 py-2.5">
            <p className="text-xs font-semibold text-amber-900">Catatan Lokal</p>
            <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
              {spot.catatanUnik}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onToggleSave(spot.id)}
          aria-pressed={isSaved}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
            isSaved
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isSaved ? 'fill-blue-700 text-blue-700' : ''}`}
            aria-hidden="true"
          />
          <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectSpot(spot)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-2 rounded-md"
        >
          <span>Lihat Detail</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
