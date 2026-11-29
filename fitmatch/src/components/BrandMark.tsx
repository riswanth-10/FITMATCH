import React, { useState } from 'react';
import { Brand } from '../types/sizing';

interface BrandMarkProps {
  brand: Pick<Brand, 'name' | 'monogram' | 'accentHex' | 'logoUrl'>;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ brand, size = 'md' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 text-base rounded-xl'
        : 'w-10 h-10 text-sm rounded-xl';

  if (brand.logoUrl && !imgFailed) {
    return (
      <div
        className={`${dims} shrink-0 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden p-1.5`}
      >
        <img
          src={brand.logoUrl}
          alt={`${brand.name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center font-display font-semibold tracking-tight text-white select-none`}
      style={{ backgroundColor: brand.accentHex || '#18181B' }}
      aria-hidden="true"
    >
      {brand.monogram || brand.name.slice(0, 2).toUpperCase()}
    </div>
  );
};
