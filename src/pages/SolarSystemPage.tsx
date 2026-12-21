import React, { Suspense, lazy, useState } from 'react';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { NAVAGRAHA_DATA } from '../data/seedData';

const SolarSystem3D = lazy(() => import('../components/SolarSystem3D'));

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class SolarErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Lightweight decorative orbital animation only — independent from product 3D inspection.
 */
export const SolarSystemPage: React.FC = () => {
  const [fallback2D, setFallback2D] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return reduced || !hasWebGL();
  });

  const Minimal2DFallback = (
    <div className="w-full min-h-[420px] sm:min-h-[520px] bg-space-black flex items-center justify-center p-6">
      <svg viewBox="-260 -260 520 520" className="w-full max-w-[460px] aspect-square" aria-label="Decorative Solar System orbital graphic">
        <defs>
          <radialGradient id="suryaDecorGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD66B" stopOpacity="1" />
            <stop offset="60%" stopColor="#D8B45B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#080D20" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="0" cy="0" r="38" fill="url(#suryaDecorGlow)" />
        {NAVAGRAHA_DATA.slice(1).map((g, idx) => {
          const angle = idx * 0.9;
          const x = Math.cos(angle) * g.orbitRadius;
          const y = Math.sin(angle) * g.orbitRadius;
          return (
            <g key={g.key}>
              <circle cx="0" cy="0" r={g.orbitRadius} fill="none" stroke="#283237" strokeWidth="1" />
              <circle cx={x} cy={y} r={8} fill={g.planetHex} />
            </g>
          );
        })}
      </svg>
    </div>
  );

  return (
    <StorefrontLayout>
      <main className="flex-1 bg-space-black text-dark-on-surface flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[1200px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-space-black">
          {fallback2D ? (
            Minimal2DFallback
          ) : (
            <SolarErrorBoundary fallback={Minimal2DFallback}>
              <Suspense fallback={Minimal2DFallback}>
                <SolarSystem3D
                  selectedId="sun"
                  onSelectBody={() => {}}
                  paused={false}
                  speedMultiplier={0.7}
                  showOrbits
                  showRashiRing={false}
                  showLabels={false}
                  quality="auto"
                  resetSignal={0}
                  onWebGLUnavailable={() => setFallback2D(true)}
                />
              </Suspense>
            </SolarErrorBoundary>
          )}
        </div>
      </main>
    </StorefrontLayout>
  );
};
