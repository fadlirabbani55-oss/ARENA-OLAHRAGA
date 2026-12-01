export type SportCategory =
  | 'Semua'
  | 'Futsal'
  | 'Lari / Jogging'
  | 'Basket'
  | 'Bulu Tangkis'
  | 'Lainnya';

export type PricingFilter = 'Semua' | 'Gratis' | 'Berbayar';

export interface SportsSpot {
  id: string;
  nama: string;
  jenis: Exclude<SportCategory, 'Semua'>;
  lokasi: string;
  kecamatan: string;
  biaya: string;
  isGratis: boolean;
  hargaNumerik: number;
  jamOperasional: string;
  waktuRamai: string;
  pencahayaanMalam: boolean;
  fasilitas: string[];
  catatanUnik: string;
  imageUrl: string;
  isCustom?: boolean;
}
