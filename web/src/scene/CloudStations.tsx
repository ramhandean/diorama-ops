import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Edges, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { AvatarItem, Tenant } from '../types';

export const healthColor: Record<Tenant['status'], string> = {
  up: '#A9D8AB',
  degraded: '#FFD58A',
  down: '#FFAEA8',
  unknown: '#A1A1AA',
};

const selectionColor = '#60A5FA';
const railColor = '#587184';

const healthSymbol: Record<Tenant['status'], string> = {
  up: '✓',
  degraded: '!',
  down: '×',
  unknown: '–',
};

export interface Station {
  id: string;
  label: string;
  status: Tenant['status'];
  selected: boolean;
  onClick: () => void;
  logoUrl?: string | null;
  active?: number;
  position?: [number, number, number];
  accent?: string;
}

function createChamferedSlab(width: number, depth: number, chamfer: number, height: number): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const c = Math.min(chamfer, hw * 0.4, hd * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.lineTo(hw, -hd + c);
  shape.lineTo(hw, hd - c);
  shape.lineTo(hw - c, hd);
  shape.lineTo(-hw + c, hd);
  shape.lineTo(-hw, hd - c);
  shape.lineTo(-hw, -hd + c);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  return geo;
}

function useLogoTexture(logoUrl?: string | null): THREE.Texture | null {
  const invalidate = useThree((state) => state.invalidate);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!logoUrl) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    let created: THREE.Texture | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = img.naturalWidth || img.width || 32;
      const h = img.naturalHeight || img.height || 32;
      const scale = Math.min((size * 0.78) / w, (size * 0.78) / h);
      const dw = w * scale;
      const dh = h * scale;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

      created = new THREE.CanvasTexture(canvas);
      created.colorSpace = THREE.SRGBColorSpace;
      created.needsUpdate = true;
      setTexture(created);
      invalidate();
    };
    img.onerror = () => {
      if (!cancelled) setTexture(null);
    };
    img.src = logoUrl;

    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, [logoUrl, invalidate]);

  return texture;
}

function StationText({ label, color, size, position, rotation }: {
  label: string;
  color: string;
  size: number;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const [texture, setTexture] = useState<THREE.CanvasTexture>();
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.font = '96px system-ui';
    context.fillStyle = color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, 128, 64, 240);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    setTexture(map);
    return () => map.dispose();
  }, [label, color]);

  if (!texture) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[size * 2.66, size * 1.33]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function StationScreen({ label, logoUrl }: { label: string; logoUrl?: string | null }) {
  const texture = useLogoTexture(logoUrl);
  return (
    <group position={[0, 0.64, 0.445]}>
      <mesh>
        <planeGeometry args={[0.64, 0.42]} />
        <meshBasicMaterial color="#131619" />
      </mesh>
      {texture ? (
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[0.34, 0.34]} />
          <meshBasicMaterial map={texture} transparent />
        </mesh>
      ) : (
        <StationText position={[0, 0, 0.006]} size={0.18} color="#B7D9FF" label={label.slice(0, 2).toUpperCase()} />
      )}
    </group>
  );
}

const VISITOR_SLOTS = [-0.3, 0.3, -0.52, 0.52];

function VisitorBody() {
  return (
    <>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.14, 0.08, 0.11]} />
        <meshStandardMaterial color="#1B2023" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.17, 0.2, 0.13]} />
        <meshStandardMaterial color={selectionColor} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[0.12, 0.12, 0.12]} />
        <meshStandardMaterial color="#D6DCD8" roughness={0.6} />
      </mesh>
    </>
  );
}

function Visit({
  spawnTime,
  hubZ,
  target,
  slotIndex,
  reducedMotion,
}: {
  spawnTime: number;
  hubZ: number;
  target: [number, number, number];
  slotIndex: number;
  reducedMotion: boolean;
}) {
  const marker = useRef<THREE.Group>(null);
  const slotX = VISITOR_SLOTS[slotIndex % VISITOR_SLOTS.length];
  const endX = target[0] + slotX;
  const endZ = target[2] + 0.84;
  const corridorZ = hubZ - 0.55;
  const laneX = target[0] - 1.08;

  useFrame(({ invalidate }) => {
    const progress = reducedMotion ? 1 : Math.min(1, (performance.now() - spawnTime) / 1500);
    let px = 0;
    let pz = hubZ;

    if (progress < 0.2) {
      pz = THREE.MathUtils.lerp(hubZ, corridorZ, progress / 0.2);
    } else if (progress < 0.5) {
      const t = (progress - 0.2) / 0.3;
      px = THREE.MathUtils.lerp(0, laneX, t);
      pz = corridorZ;
    } else if (progress < 0.85) {
      const t = (progress - 0.5) / 0.35;
      px = laneX;
      pz = THREE.MathUtils.lerp(corridorZ, endZ, t);
    } else {
      const t = (progress - 0.85) / 0.15;
      px = THREE.MathUtils.lerp(laneX, endX, t);
      pz = endZ;
    }

    marker.current?.position.set(px, 0.06 + target[1] * progress, pz);
    if (progress < 1) invalidate();
  });

  return (
    <group ref={marker} position={[endX, target[1] + 0.06, endZ]}>
      <VisitorBody />
    </group>
  );
}

function Rail({ hubZ, target }: { hubZ: number; target: [number, number, number] }) {
  const [tx, , tz] = target;
  const corridorZ = hubZ - 0.55;
  const laneX = tx - 1.08;
  const dockZ = tz + 0.84;

  const trunkLen = Math.abs(hubZ - corridorZ);
  const xToLane = Math.abs(laneX);
  const zAlongLane = Math.abs(corridorZ - dockZ);
  const spurX = Math.abs(tx - laneX);

  return (
    <group position={[0, 0.056, 0]}>
      <mesh position={[0, 0, (hubZ + corridorZ) / 2]}>
        <boxGeometry args={[0.045, 0.014, trunkLen]} />
        <meshStandardMaterial color={railColor} />
      </mesh>
      {xToLane > 0.02 && (
        <mesh position={[laneX / 2, 0, corridorZ]}>
          <boxGeometry args={[xToLane + 0.045, 0.014, 0.045]} />
          <meshStandardMaterial color={railColor} />
        </mesh>
      )}
      {zAlongLane > 0.02 && (
        <mesh position={[laneX, 0, (corridorZ + dockZ) / 2]}>
          <boxGeometry args={[0.045, 0.014, zAlongLane + 0.045]} />
          <meshStandardMaterial color={railColor} />
        </mesh>
      )}
      <mesh position={[(laneX + tx) / 2, 0, dockZ]}>
        <boxGeometry args={[spurX + 0.045, 0.014, 0.045]} />
        <meshStandardMaterial color={railColor} />
      </mesh>
    </group>
  );
}

function ProjectStation({ station, position }: { station: Station; position: [number, number, number] }) {
  const edgeColor = station.selected ? selectionColor : station.accent || '#48565E';
  return (
    <group position={position} onClick={e => { e.stopPropagation(); station.onClick(); }}>
      {station.selected && (
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[1.64, 0.025, 1.46]} />
          <meshBasicMaterial color={selectionColor} transparent opacity={0.22} />
          <Edges color={selectionColor} />
        </mesh>
      )}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[1.5, 0.14, 1.32]} />
        <meshStandardMaterial color="#283137" roughness={0.85} />
        <Edges color={edgeColor} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[0.92, 0.82, 0.86]} />
        <meshStandardMaterial color="#364147" roughness={0.76} />
        <Edges color="#1B2023" />
      </mesh>
      <mesh position={[0.51, 0.45, 0]}>
        <boxGeometry args={[0.12, 0.56, 0.72]} />
        <meshStandardMaterial color="#2B3439" roughness={0.82} />
        <Edges color="#1B2023" />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[0.8, 0.07, 0.74]} />
        <meshStandardMaterial color="#455259" roughness={0.7} />
        <Edges color="#1B2023" />
      </mesh>
      <StationScreen label={station.label} logoUrl={station.logoUrl} />
      <mesh position={[0, 0.13, 0.67]}>
        <boxGeometry args={[0.38, 0.14, 0.04]} />
        <meshBasicMaterial color="#161A1C" />
        <Edges color="#394246" />
      </mesh>
      <StationText position={[0, 0.13, 0.695]} size={0.12} color={healthColor[station.status]} label={healthSymbol[station.status]} />
    </group>
  );
}

export function CloudStations({
  stations,
  avatars,
  onUnavailable,
  onOpenCreate,
  interactive = true,
}: {
  stations: Station[];
  avatars: AvatarItem[];
  onUnavailable: () => void;
  onOpenCreate: () => void;
  interactive?: boolean;
}) {
  const { camera, size, gl, invalidate } = useThree();
  const count = stations.length;
  const columns = Math.min(4, count);
  const rows = Math.ceil(count / 4);
  const positions = useMemo(() => new Map(stations.map((station, index) => [
    station.id,
    station.position ?? [
      (index % columns - (columns - 1) / 2) * 2.45,
      0,
      (Math.floor(index / columns) - (rows - 1) / 2) * 2.5 - 0.55,
    ] as [number, number, number],
  ])), [stations, columns, rows]);
  const width = Math.max(6.2, columns * 2.45 + 1.5, ...Array.from(positions.values(), ([x]) => Math.abs(x) * 2 + 3));
  const depth = Math.max(5.6, rows * 2.5 + 2.2, ...Array.from(positions.values(), ([, , z]) => Math.abs(z) * 2 + 3));
  const top = Math.max(1.5, ...Array.from(positions.values(), ([, y]) => y + 1.5));
  const bottom = Math.min(0, ...Array.from(positions.values(), ([, y]) => y));
  const hubZ = depth * 0.5 - 0.65;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const baseGeo = useMemo(() => createChamferedSlab(width, depth, 0.55, 0.42), [width, depth]);
  const deckGeo = useMemo(() => createChamferedSlab(width - 0.2, depth - 0.2, 0.48, 0.06), [width, depth]);

  useEffect(() => () => {
    baseGeo.dispose();
    deckGeo.dispose();
  }, [baseGeo, deckGeo]);

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const centerY = (top + bottom - 1.5) / 2 + 0.42;
    const distance = Math.max(10, width, depth, top - bottom);
    camera.position.set(distance, centerY + distance * 0.858, distance);
    camera.lookAt(0, centerY, 0);
    camera.far = Math.max(100, distance * 4);
    camera.updateMatrixWorld();
    const corners = [-1, 1].flatMap(x =>
      [-1, 1].flatMap(z =>
        [bottom, top].map(y => new THREE.Vector3((x * width) / 2, y, (z * depth) / 2).applyMatrix4(camera.matrixWorldInverse)),
      ),
    );
    const span = (axis: 'x' | 'y') => Math.max(...corners.map(p => p[axis])) - Math.min(...corners.map(p => p[axis]));
    camera.zoom = Math.min(size.width / span('x'), size.height / span('y')) * 0.82;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, width, depth, top, bottom, invalidate]);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('webglcontextlost', onUnavailable);
    return () => el.removeEventListener('webglcontextlost', onUnavailable);
  }, [gl, onUnavailable]);

  const visitorMarkers = useMemo(() => {
    const list: Array<{ key: string; target: [number, number, number]; spawnTime: number; slotIndex: number }> = [];
    const livePerStation = new Map<string, number>();

    avatars
      .filter(event => event.state !== 'leaving' && positions.has(event.tenantId))
      .slice(-16)
      .forEach(event => {
        const idx = livePerStation.get(event.tenantId) ?? 0;
        livePerStation.set(event.tenantId, idx + 1);
        list.push({
          key: event.vid,
          target: positions.get(event.tenantId)!,
          spawnTime: event.spawnTime,
          slotIndex: idx,
        });
      });

    stations.forEach(station => {
      const target = positions.get(station.id);
      if (!target) return;
      const desired = Math.min(4, station.active ?? 0);
      const current = livePerStation.get(station.id) ?? 0;
      for (let i = current; i < desired; i++) {
        list.push({
          key: `active-${station.id}-${i}`,
          target,
          spawnTime: 0,
          slotIndex: i,
        });
      }
    });

    return list;
  }, [avatars, stations, positions]);

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[6, 10, 5]} intensity={1.9} />
      <directionalLight position={[-6, 4, -4]} intensity={0.45} color="#B7D9FF" />
      {interactive && (
        <OrbitControls target={[0, (top + bottom - 1.5) / 2 + 0.42, 0]} enablePan={false} enableDamping={false} maxPolarAngle={Math.PI / 2.2} onChange={() => invalidate()} />
      )}

      {/* Chamfered octagonal dark slate platform */}
      <mesh geometry={baseGeo} position={[0, -0.01, 0]}>
        <meshStandardMaterial color="#344354" roughness={0.88} />
        <Edges color="#394246" />
      </mesh>
      <mesh geometry={deckGeo} position={[0, 0.05, 0]}>
        <meshStandardMaterial color="#293642" roughness={0.9} />
        <Edges color="#64798D" />
      </mesh>

      {/* Central lobby portal node */}
      <group position={[0, 0.055, hubZ]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.17, 0.25, 24]} />
          <meshBasicMaterial color={selectionColor} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
          <circleGeometry args={[0.17, 24]} />
          <meshBasicMaterial color="#161A1C" />
        </mesh>
      </group>

      {/* Empty canvas dock */}
      {!count && (
        <group position={[0, 0.08, -0.4]} onClick={onOpenCreate}>
          <mesh>
            <boxGeometry args={[1.65, 0.06, 1.35]} />
            <meshStandardMaterial color="#161A1C" roughness={0.9} />
            <Edges color={selectionColor} />
          </mesh>
          <StationText rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} size={0.46} color={selectionColor} label="+" />
        </group>
      )}

      {/* Telemetry rails + stations */}
      {stations.map(station => {
        const position = positions.get(station.id)!;
        return (
          <group key={station.id}>
            <Rail hubZ={hubZ} target={position} />
            <ProjectStation station={station} position={position} />
          </group>
        );
      })}

      {/* Visitor markers */}
      {visitorMarkers.map(marker => (
        <Visit
          key={marker.key}
          spawnTime={marker.spawnTime}
          hubZ={hubZ}
          target={marker.target}
          slotIndex={marker.slotIndex}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}
