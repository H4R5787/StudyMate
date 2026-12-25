import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-7 w-7' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="8" className="fill-[var(--accent-primary)]" />
    <path
      d="M8.5 11.2C10.9 10.1 13.7 10.4 16 12C18.3 10.4 21.1 10.1 23.5 11.2V21.8C21.1 20.8 18.3 21.1 16 22.6C13.7 21.1 10.9 20.8 8.5 21.8V11.2Z"
      stroke="white"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path d="M16 12V22.4" stroke="white" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);
