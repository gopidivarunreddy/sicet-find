import React from 'react';
import { useApp } from '../../context/AppContext';

export const AmbientBackground: React.FC = () => {
  const { theme } = useApp();

  if (theme === 'midnight') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#060A16] via-[#0B1226] to-[#0F172A]"
      >
        {/* Emerald 3D Orb */}
        <div
          className="animate-float-slow absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full opacity-35 blur-[90px]"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(16, 185, 129, 0.72), rgba(6, 78, 59, 0.1) 70%)'
          }}
        />
        {/* Cyan Crystal Sphere */}
        <div
          className="animate-float-reverse absolute right-[-6%] top-[12%] h-[460px] w-[460px] rounded-full opacity-30 blur-[100px]"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(34, 211, 238, 0.7), rgba(8, 51, 68, 0.1) 70%)'
          }}
        />
        {/* Violet Sphere */}
        <div
          className="animate-float-slow absolute bottom-[-10%] left-[22%] h-[440px] w-[440px] rounded-full opacity-25 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle at 40% 40%, rgba(139, 92, 246, 0.65), rgba(46, 16, 101, 0.05) 72%)'
          }}
        />
        {/* Warm Peach Accent Orb */}
        <div
          className="animate-float-reverse absolute bottom-[14%] right-[18%] h-[300px] w-[300px] rounded-full opacity-20 blur-[95px]"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(251, 146, 60, 0.55), rgba(124, 45, 18, 0.05) 72%)'
          }}
        />
        {/* Subtle grid lattice */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-[#E6F2FF] to-[#F8FAFC]"
    >
      {/* Sun-readable Cobalt Ambient Orb */}
      <div
        className="animate-float-slow absolute -left-20 -top-20 h-[420px] w-[420px] rounded-full opacity-45 blur-[90px]"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(56, 189, 248, 0.55), rgba(14, 165, 233, 0.05) 72%)'
        }}
      />
      {/* Cyan / Cobalt Sphere */}
      <div
        className="animate-float-reverse absolute right-[-4%] top-[10%] h-[420px] w-[420px] rounded-full opacity-40 blur-[95px]"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(37, 99, 235, 0.38), rgba(191, 219, 254, 0.08) 72%)'
        }}
      />
      {/* Mint Emerald Sphere */}
      <div
        className="animate-float-slow absolute bottom-[-8%] left-[25%] h-[360px] w-[360px] rounded-full opacity-35 blur-[95px]"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(16, 185, 129, 0.32), rgba(209, 250, 229, 0.06) 72%)'
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(15,23,42,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.35) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }}
      />
    </div>
  );
};
