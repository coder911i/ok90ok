import React, { useEffect, useState } from 'react';
import { IMAGE_MAP } from '../data/seedData';
import { ImageKey } from '../types/store';

interface SmartImageProps {
  imageKey: ImageKey;
  src?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  /** When true, do not fall back to an unrelated stock asset if src is empty */
  strictSrc?: boolean;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  imageKey,
  src,
  alt,
  className = '',
  style,
  strictSrc = false,
}) => {
  const [failed, setFailed] = useState(false);
  const meta = IMAGE_MAP[imageKey] ?? IMAGE_MAP.rudraksha;
  const hasExplicitSrc = Boolean(src && src.trim().length > 0);
  const resolvedSrc = hasExplicitSrc && !failed ? src! : meta.src;

  useEffect(() => {
    setFailed(false);
  }, [src, imageKey]);

  if (!resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-light-surface-container-low text-light-on-surface-variant p-4 text-center ${className}`}
        role="img"
        aria-label={alt || meta.alt}
      >
        <span className="material-symbols-outlined text-[28px] opacity-45 mb-1" aria-hidden="true">
          auto_awesome
        </span>
        <span className="font-label text-[11px] leading-tight max-w-[160px] truncate opacity-75">
          {alt || meta.alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt || meta.alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={style}
      className={className}
    />
  );
};
