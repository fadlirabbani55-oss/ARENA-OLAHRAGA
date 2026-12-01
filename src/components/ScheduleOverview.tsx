import { SportsSpot } from '../types/sports';

interface ScheduleOverviewProps {
  spots: SportsSpot[];
  onSelectSpot: (spot: SportsSpot) => void;
}

export function ScheduleOverview({ spots, onSelectSpot }: ScheduleOverviewProps) {
  return (
    <section
      id="jadwal-ramai"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 border-t border-slate-200"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold text-blue-700">Panduan Kunjungan</p>
          <h2 className="font-display text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Ringkasan Jam Ramai &amp; Tarif
          </h2>
        </div>
        <p className="text-sm text-slate-600 max-w-md">
          Bandingkan waktu operasional, estimasi jam paling ramai, serta biaya akses tiap lokasi
          sebelum berangkat.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">Nama Tempat</th>
                <th className="py-3.5 px-4">Olahraga</th>
                <th className="py-3.5 px-4">Jam Buka</th>
                <th className="py-3.5 px-4">Waktu Ramai</th>
                <th className="py-3.5 px-4 text-right">Tarif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {spots.map((spot) => (
                <tr
                  key={spot.id}
                  onClick={() => onSelectSpot(spot)}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {spot.nama}
                    <span className="block text-xs font-normal text-slate-500 mt-0.5">
                      {spot.lokasi}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                    {spot.jenis}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                    {spot.jamOperasional}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{spot.waktuRamai}</td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono-tabular text-xs font-semibold whitespace-nowrap ${
                      spot.isGratis ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {spot.isGratis
                      ? 'Gratis'
                      : `Rp ${spot.hargaNumerik.toLocaleString('id-ID')} / jam`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
