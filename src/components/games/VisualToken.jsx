import React from 'react';

function SingleShapeSvg({ shape, fill, stroke, size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      {shape === 'circle' && (
        <circle cx="24" cy="24" r="18" fill={fill} stroke={stroke} strokeWidth="3" />
      )}
      {shape === 'square' && (
        <rect x="7" y="7" width="34" height="34" rx="7" fill={fill} stroke={stroke} strokeWidth="3" />
      )}
      {shape === 'triangle' && (
        <polygon points="24,6 42,40 6,40" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      )}
      {shape === 'diamond' && (
        <polygon points="24,5 43,24 24,43 5,24" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      )}
      {shape === 'star' && (
        <polygon
          points="24,5 29.5,16.5 42,18.2 33,27 35.2,39.5 24,33.5 12.8,39.5 15,27 6,18.2 18.5,16.5"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {shape === 'hexagon' && (
        <polygon
          points="24,5 40,14 40,34 24,43 8,34 8,14"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export default function VisualToken({ token, size = 'md', showLabel = false }) {
  if (!token) {
    return (
      <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-[#94A3B8] bg-white/80 px-4 py-3 text-xl font-bold text-[#64748B]">
        ?
      </div>
    );
  }

  const iconSizes = {
    sm: 28,
    md: 42,
    lg: 54,
  };
  const svgSize = iconSizes[size] || 42;

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      {token.kind === 'object' && (
        <span
          role="img"
          aria-label={token.label}
          className={
            size === 'sm'
              ? 'text-2xl leading-none'
              : size === 'lg'
              ? 'text-5xl leading-none'
              : 'text-4xl leading-none'
          }
        >
          {token.symbol}
        </span>
      )}

      {token.kind === 'number' && (
        <span
          aria-label={token.label}
          className={`flex items-center justify-center rounded-2xl bg-[#EBF4FF] font-bold text-[#234F75] border-2 border-[#BFD9F2] ${
            size === 'sm'
              ? 'h-9 w-9 text-lg'
              : size === 'lg'
              ? 'h-14 w-14 text-3xl'
              : 'h-12 w-12 text-2xl'
          }`}
        >
          {token.value}
        </span>
      )}

      {token.kind === 'shape' && (
        <SingleShapeSvg
          shape={token.shape}
          fill={token.fill}
          stroke={token.stroke}
          size={svgSize}
        />
      )}

      {token.kind === 'count' && (
        <div className="flex flex-wrap items-center justify-center gap-1 max-w-[84px]">
          {Array.from({ length: token.count }).map((_, idx) => (
            <SingleShapeSvg
              key={idx}
              shape={token.shape}
              fill={token.fill}
              stroke={token.stroke}
              size={token.count >= 4 ? 18 : 22}
            />
          ))}
        </div>
      )}

      {showLabel && (
        <span className="text-xs font-medium text-[#52637A] leading-tight text-center">
          {token.label}
        </span>
      )}
    </div>
  );
}
