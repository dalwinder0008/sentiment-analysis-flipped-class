import React, { useEffect, useRef, ReactNode } from 'react';

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'blue' | 'purple' | 'green' | 'red' | 'orange';
  size?: 'sm' | 'md' | 'lg';
  width?: string | number;
  height?: string | number;
  customSize?: boolean;
}

const glowColorMap = {
  blue: { base: 220, spread: 40, hex: 'rgba(99, 102, 241, 0.08)' },
  purple: { base: 270, spread: 40, hex: 'rgba(139, 92, 246, 0.08)' },
  green: { base: 142, spread: 40, hex: 'rgba(16, 185, 129, 0.08)' },
  red: { base: 350, spread: 40, hex: 'rgba(244, 63, 94, 0.08)' },
  orange: { base: 38, spread: 40, hex: 'rgba(245, 158, 11, 0.08)' }
};

const sizeMap = {
  sm: 'w-48 h-64',
  md: 'w-64 h-80',
  lg: 'w-80 h-96'
};

const GlowCard: React.FC<GlowCardProps> = ({ 
  children, 
  className = '', 
  glowColor = 'blue',
  size = 'md',
  width,
  height,
  customSize = false
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!cardRef.current) return;
      
      // Throttle pointer sync via requestAnimationFrame for top-notch 60+ FPS performance
      if (rafId.current) return;
      rafId.current = requestAnimationFrame(() => {
        if (cardRef.current) {
          const rect = cardRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          cardRef.current.style.setProperty('--mouse-x', `${x}px`);
          cardRef.current.style.setProperty('--mouse-y', `${y}px`);
        }
        rafId.current = null;
      });
    };

    const card = cardRef.current;
    if (card) {
      card.addEventListener('pointermove', handlePointerMove);
    }

    return () => {
      if (card) card.removeEventListener('pointermove', handlePointerMove);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const colorConfig = glowColorMap[glowColor];

  // Sizing
  const getSizeClasses = () => {
    if (customSize) return '';
    return sizeMap[size];
  };

  const inlineStyles: React.CSSProperties = {
    width: width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  return (
    <div
      ref={cardRef}
      style={inlineStyles}
      className={`
        group/card relative rounded-2xl
        bg-white/95
        border border-slate-200/90 hover:border-slate-300
        shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05),0_1px_2px_0_rgba(15,23,42,0.03)]
        hover:shadow-[0_10px_30px_-4px_rgba(15,23,42,0.08),0_2px_4px_0_rgba(15,23,42,0.04)]
        transition-all duration-300 ease-out
        overflow-hidden
        ${getSizeClasses()}
        ${!customSize ? 'aspect-[3/4]' : ''}
        p-6
        ${className}
      `}
    >
      {/* Subtle Human-Centered Interactive Spotlight Layer */}
      <div 
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${colorConfig.hex}, transparent 70%)`
        }}
      />
      
      {/* Content wrapper */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {children}
      </div>
    </div>
  );
};

export { GlowCard };
