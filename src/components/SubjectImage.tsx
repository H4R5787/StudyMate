import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SubjectImageProps {
  src: string;
  alt: string;
  className?: string;
  accentHex?: string;
}

export const SubjectImage: React.FC<SubjectImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  accentHex = '#0f6b5d',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{
          background: `linear-gradient(135deg, ${accentHex}22 0%, ${accentHex}08 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-8 w-8 opacity-40" style={{ color: accentHex }} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
