import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AvatarItem, Tenant } from '../types';
import { CloudStations, Station } from '../scene/CloudStations';

export type ShowcaseStage = 'overview' | 'visitors' | 'uptime' | 'instructions';

interface LandingDioramaCanvasProps {
  stage?: ShowcaseStage;
  interactive?: boolean;
  onSelectBooth?: (tenantName: string) => void;
  onReady: () => void;
  onUnavailable: () => void;
}

const PREVIEW_PROJECTS: Array<{ id: string; name: string; status: Tenant['status'] }> = [
  { id: 'demo-docs', name: 'Dokumentasi', status: 'up' },
  { id: 'demo-web', name: 'Web utama', status: 'up' },
  { id: 'demo-api', name: 'API', status: 'up' },
];

function ReportFirstFrame({ onReady }: { onReady: () => void }) {
  const reported = useRef(false);
  useFrame(() => {
    if (reported.current) return;
    reported.current = true;
    onReady();
  });
  return null;
}

export const LandingDioramaCanvas: React.FC<LandingDioramaCanvasProps> = ({
  stage = 'overview',
  interactive = true,
  onSelectBooth,
  onReady,
  onUnavailable,
}) => {
  const stations: Station[] = useMemo(
    () =>
      PREVIEW_PROJECTS.map((project, index) => ({
        id: project.id,
        label: project.name,
        status: stage === 'uptime' && index === 2 ? 'degraded' : project.status,
        selected: stage === 'instructions' && index === 1,
        onClick: () => onSelectBooth?.(project.name),
      })),
    [stage, onSelectBooth],
  );

  const avatars: AvatarItem[] = useMemo(() => {
    if (stage !== 'visitors' && stage !== 'overview') return [];
    const now = performance.now();
    return PREVIEW_PROJECTS.map((project, index) => ({
      vid: `demo-visit-${project.id}`,
      tenantId: project.id,
      spawnTime: now - index * 450,
      state: 'idle',
    }));
  }, [stage]);

  return (
    <Canvas orthographic frameloop="demand" dpr={[1, 1.5]} camera={{ near: 0.1, far: 100 }}>
      <React.Suspense fallback={null}>
        <CloudStations
          stations={stations}
          avatars={avatars}
          interactive={interactive}
          onUnavailable={onUnavailable}
          onOpenCreate={() => {}}
        />
        <ReportFirstFrame onReady={onReady} />
      </React.Suspense>
    </Canvas>
  );
};
