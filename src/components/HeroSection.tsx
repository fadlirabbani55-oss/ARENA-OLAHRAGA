import { ArrowDown, CheckCircle2 } from 'lucide-react';
import { HERO_IMAGE } from '../data/sportsSpots';
import { VenueImage } from './VenueImage';

interface HeroSectionProps {
  totalSpots: number;
  freeSpotsCount: number;
  nightLitCount: number;
  savedCount: number;
  onExploreFree: () => void;
}

export function HeroSection({
  totalSpots,
  freeSpotsCount,
  nightLitCount,
  savedCount,
  onExploreFree,
}: HeroSectionProps) {
  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-700 tracking-tight mb-3">
                Direktori Tempat Olahraga Lokal
              </p>
              <h1
                className="font-display font-bold text-slate-900 tracking-tight leading-[1.05] text-balance"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.5rem)' }}
              >
                Temukan Lapangan &amp; Lintasan Olahraga Terdekat
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Panduan praktis tempat olahraga pilihan di sekitar kota—lengkap dengan tarif sewa
                per jam, kondisi fasilitas, ketersediaan lampu malam, serta catatan jam ramai dari
                komunitas setempat.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#direktori"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>Jelajahi Direktori</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onExploreFree}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Tampilkan Lokasi Gratis</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <VenueImage
                src={HERO_IMAGE}
                alt="Komplek stadion utama dan lintasan lari pagi hari"
                title="Komplek Stadion Utama"
                category="Lari / Jogging"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <p className="text-xs font-medium text-slate-200">
                  Sorotan Fasilitas Umum · Terbuka Pagi &amp; Sore
                </p>
                <p className="text-lg font-semibold leading-snug mt-0.5">
                  Lintasan Tartan Stadion Utama &amp; Ruang Terbuka Publik
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column operational summary strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Lokasi Terdaftar</p>
            <p className="mt-1 font-mono-tabular text-2xl font-medium text-slate-900">
              {totalSpots} Tempat
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Fasilitas Gratis</p>
            <p className="mt-1 font-mono-tabular text-2xl font-medium text-emerald-700">
              {freeSpotsCount} Lokasi
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Buka Hingga Malam</p>
            <p className="mt-1 font-mono-tabular text-2xl font-medium text-slate-900">
              {nightLitCount} Lokasi
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Daftar Tersimpan Anda</p>
            <p className="mt-1 font-mono-tabular text-2xl font-medium text-blue-700">
              {savedCount} Pilihan
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
