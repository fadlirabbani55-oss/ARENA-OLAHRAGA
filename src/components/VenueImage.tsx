import { useState } from 'react';
import { MapPin } from 'lucide-react';

interface VenueImageProps {
  src: string;
  alt: string;
  title: string;
  category: string;
  className?: string;
}

export function VenueImage({
  src,
  alt,
  title,
  category,
  className = 'w-full h-full object-cover',
}: VenueImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <MapPin className="w-7 h-7 text-blue-700 mb-2" aria-hidden="true" />
        <p className="text-xs font-medium text-slate-500">{category}</p>
        <p className="text-sm font-semibold text-slate-800 mt-1 line-clamp-2">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
