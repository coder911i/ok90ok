import React, { Suspense, lazy } from 'react';
import type { SacredModelKind } from './ThreeArtifactViewer';

const ThreeArtifactViewer = lazy(() => import('./ThreeArtifactViewer'));

interface LazyThreeViewerProps {
  kind: SacredModelKind;
  modelUrl?: string;
  modelLabel?: string;
  accentColor?: string;
  heightClass?: string;
  interactive?: boolean;
  fallback: React.ReactNode;
}

class ThreeErrorBoundary extends React.Component<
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

export const LazyThreeViewer: React.FC<LazyThreeViewerProps> = ({
  kind,
  modelUrl,
  modelLabel,
  accentColor,
  heightClass,
  interactive,
  fallback,
}) => {
  return (
    <ThreeErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <ThreeArtifactViewer
          kind={kind}
          modelUrl={modelUrl}
          modelLabel={modelLabel}
          accentColor={accentColor}
          heightClass={heightClass}
          interactive={interactive}
          fallback={fallback}
        />
      </Suspense>
    </ThreeErrorBoundary>
  );
};
