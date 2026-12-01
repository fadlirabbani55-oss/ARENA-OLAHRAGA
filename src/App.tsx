import { useEffect, useMemo, useState } from 'react';
import { AddSpotModal } from './components/AddSpotModal';
import { ChatAssistant } from './components/ChatAssistant';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ScheduleOverview } from './components/ScheduleOverview';
import { SpotCard } from './components/SpotCard';
import { SpotDetailModal } from './components/SpotDetailModal';
import { INITIAL_SPORTS_SPOTS } from './data/sportsSpots';
import { PricingFilter, SportCategory, SportsSpot } from './types/sports';

const SAVED_STORAGE_KEY = 'lsh_saved_spot_ids';
const CUSTOM_SPOTS_STORAGE_KEY = 'lsh_custom_spots';

export default function App() {
  const [customSpots, setCustomSpots] = useState<SportsSpot[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_SPOTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SportsSpot[]) : [];
    } catch {
      return [];
    }
  });

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SportCategory>('Semua');
  const [pricingFilter, setPricingFilter] = useState<PricingFilter>('Semua');
  const [nightOnly, setNightOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);

  const [selectedSpot, setSelectedSpot] = useState<SportsSpot | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SPOTS_STORAGE_KEY, JSON.stringify(customSpots));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [customSpots]);

  const allSpots = useMemo(() => [...customSpots, ...INITIAL_SPORTS_SPOTS], [customSpots]);

  const filteredSpots = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allSpots.filter((spot) => {
      if (selectedCategory !== 'Semua' && spot.jenis !== selectedCategory) {
        return false;
      }
      if (pricingFilter === 'Gratis' && !spot.isGratis) {
        return false;
      }
      if (pricingFilter === 'Berbayar' && spot.isGratis) {
        return false;
      }
      if (nightOnly && !spot.pencahayaanMalam) {
        return false;
      }
      if (savedOnly && !savedIds.includes(spot.id)) {
        return false;
      }
      if (query) {
        const searchableText = [
          spot.nama,
          spot.jenis,
          spot.lokasi,
          spot.kecamatan,
          spot.catatanUnik,
          ...spot.fasilitas,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchableText.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [allSpots, searchQuery, selectedCategory, pricingFilter, nightOnly, savedOnly, savedIds]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'Semua' ||
    pricingFilter !== 'Semua' ||
    nightOnly ||
    savedOnly;

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setPricingFilter('Semua');
    setNightOnly(false);
    setSavedOnly(false);
  };

  const handleFilterFreeOnly = () => {
    setSelectedCategory('Semua');
    setPricingFilter('Gratis');
    setNightOnly(false);
    setSavedOnly(false);
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAddSpot = (spot: SportsSpot) => {
    setCustomSpots((prev) => [spot, ...prev]);
    resetAllFilters();
  };

  const handleDeleteCustomSpot = (id: string) => {
    setCustomSpots((prev) => prev.filter((item) => item.id !== id));
    setSavedIds((prev) => prev.filter((item) => item !== id));
  };

  const freeSpotsCount = useMemo(
    () => allSpots.filter((spot) => spot.isGratis).length,
    [allSpots],
  );
  const nightLitCount = useMemo(
    () => allSpots.filter((spot) => spot.pencahayaanMalam).length,
    [allSpots],
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onFilterFree={handleFilterFreeOnly}
        onResetFilters={resetAllFilters}
      />

      <main className="flex-1">
        <HeroSection
          totalSpots={allSpots.length}
          freeSpotsCount={freeSpotsCount}
          nightLitCount={nightLitCount}
          savedCount={savedIds.length}
          onExploreFree={() => {
            handleFilterFreeOnly();
            document.getElementById('direktori')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <section
          id="direktori"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-sm font-semibold text-blue-700">Daftar Tempat Pilihan</p>
              <h2 className="font-display text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Direktori Lapangan &amp; Fasilitas
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Saring berdasarkan cabang olahraga, status biaya masuk, atau ketersediaan lampu
              penerangan malam.
            </p>
          </div>

          <FilterToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            pricingFilter={pricingFilter}
            onPricingChange={setPricingFilter}
            nightOnly={nightOnly}
            onToggleNightOnly={() => setNightOnly((prev) => !prev)}
            savedOnly={savedOnly}
            onToggleSavedOnly={() => setSavedOnly((prev) => !prev)}
            savedCount={savedIds.length}
            resultCount={filteredSpots.length}
            onResetAll={resetAllFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {filteredSpots.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSpots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  isSaved={savedIds.includes(spot.id)}
                  onToggleSave={handleToggleSave}
                  onSelectSpot={setSelectedSpot}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 bg-white border border-slate-200 rounded-xl p-10 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                Tidak ada lokasi yang cocok dengan filter Anda
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                Coba ubah kata kunci pencarian atau atur ulang kategori olahraga untuk melihat seluruh
                daftar tempat.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          )}
        </section>

        <ScheduleOverview spots={allSpots} onSelectSpot={setSelectedSpot} />

        <section
          id="tentang"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-slate-200"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5">
              <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                Tentang Local Sports Hub
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Direktori ringkas yang dirancang untuk memudahkan warga menemukan lapangan futsal,
                lintasan lari, gelanggang bulu tangkis, dan lapangan basket terbuka tanpa proses
                rumit.
              </p>
            </div>
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-semibold text-slate-900">Informasi Praktis di Lapangan</h3>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Setiap entri dilengkapi catatan langsung mengenai kondisi pencahayaan malam, waktu
                  paling ramai, hingga saran pemesanan tempat.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Kontribusi Warga Lokal</h3>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Punya rekomendasi tempat olahraga baru? Gunakan tombol Tambah Tempat di bagian atas
                  untuk menyimpannya di daftar perangkat Anda.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            Local Sports Hub — Direktori Tempat Olahraga Lokal
          </p>
          <p>Ringkas, cepat diakses, dan ramah perangkat seluler maupun desktop.</p>
        </div>
      </footer>

      <SpotDetailModal
        spot={selectedSpot}
        isSaved={selectedSpot ? savedIds.includes(selectedSpot.id) : false}
        onClose={() => setSelectedSpot(null)}
        onToggleSave={handleToggleSave}
        onDeleteCustomSpot={handleDeleteCustomSpot}
        onAskAssistant={(spot) => {
          setPendingChatPrompt(
            `Berikan info dan tips berkunjung untuk ${spot.nama} di ${spot.lokasi}.`,
          );
          setIsChatOpen(true);
        }}
      />

      <AddSpotModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddSpot={handleAddSpot}
      />

      <ChatAssistant
        spots={allSpots}
        isOpen={isChatOpen}
        onOpenChange={setIsChatOpen}
        pendingPrompt={pendingChatPrompt}
        onPendingPromptHandled={() => setPendingChatPrompt(null)}
      />
    </div>
  );
}
