import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_IMAGES } from '../data/sportsSpots';
import { SportCategory, SportsSpot } from '../types/sports';

interface AddSpotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSpot: (spot: SportsSpot) => void;
}

const VALID_CATEGORIES: Exclude<SportCategory, 'Semua'>[] = [
  'Futsal',
  'Lari / Jogging',
  'Basket',
  'Bulu Tangkis',
  'Lainnya',
];

export function AddSpotModal({ isOpen, onClose, onAddSpot }: AddSpotModalProps) {
  const [nama, setNama] = useState('');
  const [jenis, setJenis] = useState<Exclude<SportCategory, 'Semua'>>('Futsal');
  const [lokasi, setLokasi] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [isGratis, setIsGratis] = useState(true);
  const [hargaPerJam, setHargaPerJam] = useState('');
  const [jamOperasional, setJamOperasional] = useState('06:00 - 21:00');
  const [waktuRamai, setWaktuRamai] = useState('Akhir Pekan Sore (16:00 - 18:00)');
  const [pencahayaanMalam, setPencahayaanMalam] = useState(true);
  const [fasilitasInput, setFasilitasInput] = useState('');
  const [catatanUnik, setCatatanUnik] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setNama('');
    setJenis('Futsal');
    setLokasi('');
    setKecamatan('');
    setIsGratis(true);
    setHargaPerJam('');
    setJamOperasional('06:00 - 21:00');
    setWaktuRamai('Akhir Pekan Sore (16:00 - 18:00)');
    setPencahayaanMalam(true);
    setFasilitasInput('');
    setCatatanUnik('');
    setErrorMessage('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = nama.trim();
    const trimmedLocation = lokasi.trim();

    if (!trimmedName || !trimmedLocation) {
      setErrorMessage('Nama tempat dan alamat lokasi wajib diisi.');
      return;
    }

    let numericPrice = 0;
    if (!isGratis) {
      numericPrice = Number(hargaPerJam.replace(/[^0-9]/g, ''));
      if (!numericPrice || numericPrice <= 0) {
        setErrorMessage('Masukkan tarif sewa per jam yang valid untuk lokasi berbayar.');
        return;
      }
    }

    const parsedFacilities = fasilitasInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const newSpot: SportsSpot = {
      id: `custom-${Date.now()}`,
      nama: trimmedName,
      jenis,
      lokasi: trimmedLocation,
      kecamatan: kecamatan.trim() || 'Sekitar Kota',
      biaya: isGratis
        ? 'Gratis'
        : `Berbayar (Rp ${numericPrice.toLocaleString('id-ID')} / jam)`,
      isGratis,
      hargaNumerik: numericPrice,
      jamOperasional: jamOperasional.trim() || '06:00 - 21:00',
      waktuRamai: waktuRamai.trim() || 'Akhir pekan sore',
      pencahayaanMalam,
      fasilitas: parsedFacilities.length > 0 ? parsedFacilities : ['Area Olahraga Terbuka'],
      catatanUnik:
        catatanUnik.trim() || 'Ditambahkan dari kontribusi komunitas Local Sports Hub.',
      imageUrl: CATEGORY_IMAGES[jenis],
      isCustom: true,
    };

    onAddSpot(newSpot);
    resetForm();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-spot-title"
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="add-spot-title" className="font-display text-2xl font-bold text-slate-900">
              Tambah Tempat Olahraga
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bagikan lapangan atau lintasan olahraga favorit di sekitar Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label htmlFor="spot-nama" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Tempat Olahraga *
            </label>
            <input
              id="spot-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Lapangan Basket Merdeka"
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="spot-jenis"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kategori Olahraga
              </label>
              <select
                id="spot-jenis"
                value={jenis}
                onChange={(e) => setJenis(e.target.value as Exclude<SportCategory, 'Semua'>)}
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="spot-kecamatan"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Kawasan / Kecamatan
              </label>
              <input
                id="spot-kecamatan"
                type="text"
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                placeholder="Contoh: Pusat Kota"
                className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="spot-lokasi" className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Lengkap *
            </label>
            <input
              id="spot-lokasi"
              type="text"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Contoh: Jl. Teuku Umar No. 45"
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1">Tipe Biaya</span>
              <div className="inline-flex w-full p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setIsGratis(true)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    isGratis ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Gratis
                </button>
                <button
                  type="button"
                  onClick={() => setIsGratis(false)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    !isGratis ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Berbayar
                </button>
              </div>
            </div>

            {!isGratis ? (
              <div>
                <label
                  htmlFor="spot-harga"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tarif per Jam (Rp) *
                </label>
                <input
                  id="spot-harga"
                  type="number"
                  min={1000}
                  step={5000}
                  value={hargaPerJam}
                  onChange={(e) => setHargaPerJam(e.target.value)}
                  placeholder="150000"
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="spot-jam"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Jam Operasional
                </label>
                <input
                  id="spot-jam"
                  type="text"
                  value={jamOperasional}
                  onChange={(e) => setJamOperasional(e.target.value)}
                  placeholder="06:00 - 18:00"
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            )}
          </div>

          {!isGratis && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="spot-jam-berbayar"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Jam Operasional
                </label>
                <input
                  id="spot-jam-berbayar"
                  type="text"
                  value={jamOperasional}
                  onChange={(e) => setJamOperasional(e.target.value)}
                  placeholder="08:00 - 23:00"
                  className="w-full px-3.5 py-2 text-sm font-mono-tabular text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
              <div>
                <label
                  htmlFor="spot-ramai"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Waktu Paling Ramai
                </label>
                <input
                  id="spot-ramai"
                  type="text"
                  value={waktuRamai}
                  onChange={(e) => setWaktuRamai(e.target.value)}
                  placeholder="Sabtu Malam"
                  className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="spot-fasilitas"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Fasilitas (pisahkan dengan koma)
            </label>
            <input
              id="spot-fasilitas"
              type="text"
              value={fasilitasInput}
              onChange={(e) => setFasilitasInput(e.target.value)}
              placeholder="Contoh: Rumput Sintetis, Parkir Luas, Toilet Umum"
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="spot-catatan"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Catatan Lokal
            </label>
            <textarea
              id="spot-catatan"
              rows={2}
              value={catatanUnik}
              onChange={(e) => setCatatanUnik(e.target.value)}
              placeholder="Contoh: Sebaiknya datang sebelum jam 17.00 atau booking H-2 saat akhir pekan."
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600 resize-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={pencahayaanMalam}
              onChange={(e) => setPencahayaanMalam(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Tersedia lampu penerangan untuk olahraga malam hari</span>
          </label>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer transition-colors"
            >
              Simpan ke Direktori
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
