import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type SolarBodyId =
  | 'sun'
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune';

export type SolarQualityMode = 'auto' | 'high' | 'eco';

export interface SolarBodySpec {
  id: SolarBodyId;
  name: string;
  grahaKey: string;
  category: 'Star' | 'Terrestrial' | 'Gas Giant' | 'Ice Giant';
  distanceAu: string;
  orbitalPeriod: string;
  equatorialRadiusKm: string;
  moonsCount: number;
  axialTiltDeg: string;
  orbitRadius: number;
  radius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  tiltRad: number;
  color: string;
  secondaryColor: string;
  atmosphereHex?: string;
  hasRing?: boolean;
  hasMoon?: boolean;
}

export const SOLAR_SYSTEM_BODIES: SolarBodySpec[] = [
  {
    id: 'sun',
    name: 'Sun',
    grahaKey: 'surya',
    category: 'Star',
    distanceAu: '0.00 AU',
    orbitalPeriod: 'Galactic ~230M yrs',
    equatorialRadiusKm: '696,340 km',
    moonsCount: 0,
    axialTiltDeg: '7.25°',
    orbitRadius: 0,
    radius: 3.15,
    orbitSpeed: 0,
    rotationSpeed: 0.14,
    tiltRad: 0.12,
    color: '#FFAA33',
    secondaryColor: '#FFD66B',
    atmosphereHex: '#FFB347',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    grahaKey: 'budha',
    category: 'Terrestrial',
    distanceAu: '0.39 AU',
    orbitalPeriod: '88.0 days',
    equatorialRadiusKm: '2,439 km',
    moonsCount: 0,
    axialTiltDeg: '0.03°',
    orbitRadius: 6.0,
    radius: 0.44,
    orbitSpeed: 0.92,
    rotationSpeed: 0.12,
    tiltRad: 0.01,
    color: '#A69F98',
    secondaryColor: '#69625C',
  },
  {
    id: 'venus',
    name: 'Venus',
    grahaKey: 'shukra',
    category: 'Terrestrial',
    distanceAu: '0.72 AU',
    orbitalPeriod: '224.7 days',
    equatorialRadiusKm: '6,051 km',
    moonsCount: 0,
    axialTiltDeg: '177.4°',
    orbitRadius: 8.5,
    radius: 0.72,
    orbitSpeed: 0.68,
    rotationSpeed: -0.08,
    tiltRad: 0.05,
    color: '#E6C285',
    secondaryColor: '#B88446',
    atmosphereHex: '#F3D79B',
  },
  {
    id: 'earth',
    name: 'Earth & Moon',
    grahaKey: 'chandra',
    category: 'Terrestrial',
    distanceAu: '1.00 AU',
    orbitalPeriod: '365.25 days',
    equatorialRadiusKm: '6,371 km',
    moonsCount: 1,
    axialTiltDeg: '23.44°',
    orbitRadius: 11.6,
    radius: 0.82,
    orbitSpeed: 0.52,
    rotationSpeed: 0.55,
    tiltRad: 0.41,
    color: '#2A78D9',
    secondaryColor: '#3EA36B',
    atmosphereHex: '#6EC8FF',
    hasMoon: true,
  },
  {
    id: 'mars',
    name: 'Mars',
    grahaKey: 'mangal',
    category: 'Terrestrial',
    distanceAu: '1.52 AU',
    orbitalPeriod: '687.0 days',
    equatorialRadiusKm: '3,389 km',
    moonsCount: 2,
    axialTiltDeg: '25.19°',
    orbitRadius: 14.8,
    radius: 0.56,
    orbitSpeed: 0.4,
    rotationSpeed: 0.52,
    tiltRad: 0.44,
    color: '#CF5A38',
    secondaryColor: '#8B301B',
    atmosphereHex: '#E0825E',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    grahaKey: 'brihaspati',
    category: 'Gas Giant',
    distanceAu: '5.20 AU',
    orbitalPeriod: '11.86 years',
    equatorialRadiusKm: '69,911 km',
    moonsCount: 95,
    axialTiltDeg: '3.13°',
    orbitRadius: 21.0,
    radius: 1.78,
    orbitSpeed: 0.24,
    rotationSpeed: 1.15,
    tiltRad: 0.05,
    color: '#D8A878',
    secondaryColor: '#A66C44',
    atmosphereHex: '#EED0A7',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    grahaKey: 'shani',
    category: 'Gas Giant',
    distanceAu: '9.58 AU',
    orbitalPeriod: '29.45 years',
    equatorialRadiusKm: '58,232 km',
    moonsCount: 146,
    axialTiltDeg: '26.73°',
    orbitRadius: 27.4,
    radius: 1.46,
    orbitSpeed: 0.17,
    rotationSpeed: 1.0,
    tiltRad: 0.46,
    color: '#E7CF94',
    secondaryColor: '#AE8E55',
    atmosphereHex: '#F0DDA8',
    hasRing: true,
  },
  {
    id: 'uranus',
    name: 'Uranus',
    grahaKey: 'rahu',
    category: 'Ice Giant',
    distanceAu: '19.22 AU',
    orbitalPeriod: '84.0 years',
    equatorialRadiusKm: '25,362 km',
    moonsCount: 28,
    axialTiltDeg: '97.77°',
    orbitRadius: 33.2,
    radius: 1.08,
    orbitSpeed: 0.12,
    rotationSpeed: -0.7,
    tiltRad: 1.68,
    color: '#76DCE6',
    secondaryColor: '#45A3B5',
    atmosphereHex: '#94EBF5',
    hasRing: true,
  },
  {
    id: 'neptune',
    name: 'Neptune',
    grahaKey: 'ketu',
    category: 'Ice Giant',
    distanceAu: '30.05 AU',
    orbitalPeriod: '164.8 years',
    equatorialRadiusKm: '24,622 km',
    moonsCount: 16,
    axialTiltDeg: '28.32°',
    orbitRadius: 38.6,
    radius: 1.04,
    orbitSpeed: 0.09,
    rotationSpeed: 0.72,
    tiltRad: 0.49,
    color: '#3E6CF0',
    secondaryColor: '#2240A8',
    atmosphereHex: '#6F99FF',
  },
];

const VEDIC_RASHIS = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrishchika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
] as const;

interface SolarSystem3DProps {
  selectedId: SolarBodyId;
  onSelectBody: (id: SolarBodyId) => void;
  paused: boolean;
  speedMultiplier: number;
  showOrbits: boolean;
  showRashiRing?: boolean;
  showLabels?: boolean;
  quality?: SolarQualityMode;
  resetSignal: number;
  onWebGLUnavailable: () => void;
}

const isSoftwareGlRenderer = (): boolean => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

function makeSunGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 246, 200, 0.95)');
  grad.addColorStop(0.25, 'rgba(255, 198, 86, 0.55)');
  grad.addColorStop(0.55, 'rgba(235, 118, 28, 0.18)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlanetTextures(
  spec: SolarBodySpec,
  maxAniso: number
): { albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, spec.secondaryColor);
  baseGrad.addColorStop(0.5, spec.color);
  baseGrad.addColorStop(1, spec.secondaryColor);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  if (spec.id === 'sun') {
    for (let i = 0; i < 420; i++) {
      const px = ((i * 73.1) % 1) * w;
      const py = ((i * 41.7) % 1) * h;
      const r = 4 + (i % 14);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 244, 175, 0.35)' : 'rgba(235, 92, 12, 0.28)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.id === 'earth') {
    ctx.fillStyle = '#2D8A56';
    bCtx.fillStyle = '#b8b8b8';
    for (let i = 0; i < 28; i++) {
      const cx = ((i * 89.3) % 1) * w;
      const cy = 36 + ((i * 53.7) % 1) * (h - 72);
      const rx = 18 + (i % 28);
      const ry = 10 + (i % 16);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
      bCtx.beginPath();
      bCtx.ellipse(cx, cy, rx, ry, i * 0.4, 0, Math.PI * 2);
      bCtx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.fillRect(0, 0, w, 15);
    ctx.fillRect(0, h - 15, w, 15);
    for (let c = 0; c < 42; c++) {
      const cx = ((c * 131.7) % 1) * w;
      const cy = 22 + ((c * 61.3) % 1) * (h - 44);
      ctx.fillStyle = 'rgba(255,255,255,0.30)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24 + (c % 22), 5 + (c % 5), 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.id === 'jupiter' || spec.id === 'saturn' || spec.id === 'venus' || spec.id === 'neptune' || spec.id === 'uranus') {
    for (let y = 0; y < h; y += 6) {
      const alpha = ((y * 13) % 24) / 100 + 0.08;
      ctx.fillStyle = (y / 6) % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(20,16,32,${alpha * 0.72})`;
      ctx.fillRect(0, y, w, 4 + (y % 4));
      bCtx.fillStyle = (y / 6) % 2 === 0 ? 'rgba(200,200,200,0.35)' : 'rgba(90,90,90,0.35)';
      bCtx.fillRect(0, y, w, 4);
    }
    if (spec.id === 'jupiter') {
      ctx.fillStyle = 'rgba(186, 68, 42, 0.88)';
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.64, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 190; i++) {
      const px = ((i * 97.3) % 1) * w;
      const py = ((i * 59.1) % 1) * h;
      const r = 3 + (i % 9);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.24)' : 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      bCtx.fillStyle = i % 2 === 0 ? '#505050' : '#a8a8a8';
      bCtx.beginPath();
      bCtx.arc(px, py, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace;
  bump.anisotropy = maxAniso;

  return { albedo, bump };
}

function makeSaturnRingTexture(innerHex: string, outerHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.16, innerHex);
  grad.addColorStop(0.42, outerHex);
  grad.addColorStop(0.51, 'rgba(18,16,24,0.12)');
  grad.addColorStop(0.59, innerHex);
  grad.addColorStop(0.86, outerHex);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _focusVec = new THREE.Vector3();
const _prevFocusVec = new THREE.Vector3();
const _focusDelta = new THREE.Vector3();
const _targetCameraPos = new THREE.Vector3();
const _offsetVec = new THREE.Vector3();
const _projVec = new THREE.Vector3();

export const SolarSystem3D: React.FC<SolarSystem3DProps> = ({
  selectedId,
  onSelectBody,
  paused,
  speedMultiplier,
  showOrbits,
  showRashiRing = true,
  showLabels = true,
  quality = 'auto',
  resetSignal,
  onWebGLUnavailable,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelsLayerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const isSoftwareRef = useRef<boolean>(false);

  const stateRef = useRef({
    selectedId,
    paused,
    speedMultiplier,
    showOrbits,
    showRashiRing,
    showLabels,
    quality,
    onSelectBody,
    cameraFlyingToBody: false,
    trackingSelected: true,
    hasPrevFocus: false,
    cameraResetting: false,
    userInteracting: false,
  });

  useEffect(() => {
    stateRef.current.selectedId = selectedId;
    stateRef.current.cameraFlyingToBody = true;
    stateRef.current.trackingSelected = true;
    stateRef.current.hasPrevFocus = false;
    stateRef.current.cameraResetting = false;
  }, [selectedId]);

  useEffect(() => {
    stateRef.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    stateRef.current.speedMultiplier = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    stateRef.current.showOrbits = showOrbits;
  }, [showOrbits]);

  useEffect(() => {
    stateRef.current.showRashiRing = showRashiRing;
  }, [showRashiRing]);

  useEffect(() => {
    stateRef.current.showLabels = showLabels;
  }, [showLabels]);

  useEffect(() => {
    stateRef.current.quality = quality;
    const r = rendererRef.current;
    if (r) {
      const targetPr = isSoftwareRef.current
        ? 1
        : quality === 'eco'
        ? 1
        : quality === 'high'
        ? Math.min(window.devicePixelRatio || 1, 2)
        : Math.min(window.devicePixelRatio || 1, 1.5);
      r.setPixelRatio(targetPr);
    }
  }, [quality]);

  useEffect(() => {
    stateRef.current.onSelectBody = onSelectBody;
  }, [onSelectBody]);

  useEffect(() => {
    if (resetSignal > 0) {
      stateRef.current.cameraResetting = true;
      stateRef.current.cameraFlyingToBody = false;
      stateRef.current.trackingSelected = false;
      stateRef.current.hasPrevFocus = false;
    }
  }, [resetSignal]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = isSoftwareGlRenderer();
    isSoftwareRef.current = isSoftwareGl;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLUnavailable();
      return;
    }
    rendererRef.current = renderer;

    const width = Math.max(280, mount.clientWidth || 720);
    const height = Math.max(360, mount.clientHeight || 540);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const initialQuality = stateRef.current.quality;
    renderer.setPixelRatio(
      isSoftwareGl
        ? 1
        : initialQuality === 'eco'
        ? 1
        : Math.min(window.devicePixelRatio || 1, initialQuality === 'high' ? 2 : 1.5)
    );
    renderer.setSize(width, height);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLUnavailable();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x03040e);
    scene.fog = new THREE.FogExp2(0x03040e, 0.0036);

    let isDisposed = false;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    void import('three/addons/environments/RoomEnvironment.js')
      .then(({ RoomEnvironment }) => {
        if (isDisposed) return;
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new RoomEnvironment();
        envTarget = pmrem.fromScene(envScene, 0.04);
        scene.environment = envTarget.texture;
        envScene.dispose();
        pmrem.dispose();
      })
      .catch(() => {});

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.2, 420);
    const overviewCamPos = new THREE.Vector3(0, 27, 50);
    camera.position.copy(overviewCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.8;
    controls.maxDistance = 105;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.addEventListener('start', () => {
      stateRef.current.cameraFlyingToBody = false;
      stateRef.current.cameraResetting = false;
      stateRef.current.userInteracting = true;
    });
    controls.addEventListener('end', () => {
      stateRef.current.userInteracting = false;
    });

    // Warm Sun light + subtle deep space ambient fill
    const hemi = new THREE.HemisphereLight(0x88b4ff, 0x0a0d1c, 0.45);
    scene.add(hemi);
    const sunLight = new THREE.PointLight(0xffe4aa, 3.0, 175, 0.32);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Deep-Space Subtle Nebula Backdrop Dome
    const skyGeo = new THREE.SphereGeometry(210, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        uniform float uTime;
        void main() {
          float band = exp(-pow(vDir.y * 3.2 + sin(vDir.x * 2.5) * 0.35, 2.0));
          float wisp = 0.5 + 0.5 * sin(vDir.x * 5.0 + vDir.z * 4.0 + uTime * 0.04);
          vec3 base = vec3(0.012, 0.016, 0.055);
          vec3 nebA = vec3(0.05, 0.14, 0.28) * band * (0.45 + 0.55 * wisp);
          vec3 nebB = vec3(0.14, 0.08, 0.26) * pow(band, 1.6) * (0.4 + 0.6 * cos(vDir.z * 6.0));
          gl_FragColor = vec4(base + nebA + nebB, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    geometries.push(skyGeo);
    materials.push(skyMat);
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Spectral Starfield + Galactic Band Stars
    const starCount = 2800;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const isBand = i % 3 === 0;
      const r = 90 + ((i * 37.7) % 1) * 105;
      const theta = ((i * 19.3) % 1) * Math.PI * 2;
      const phi = isBand
        ? Math.PI * 0.5 + (((i * 43.1) % 1) - 0.5) * 0.42
        : Math.acos(2 * ((i * 43.1) % 1) - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const tint =
        i % 5 === 0 ? [0.68, 0.85, 1.0] : i % 7 === 0 ? [1.0, 0.86, 0.62] : [0.95, 0.98, 1.0];
      starCol[i * 3] = tint[0];
      starCol[i * 3 + 1] = tint[1];
      starCol[i * 3 + 2] = tint[2];
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.44,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      sizeAttenuation: true,
    });
    geometries.push(starGeo);
    materials.push(starMat);
    const starPoints = new THREE.Points(starGeo, starMat);
    starPoints.rotation.z = 0.35;
    scene.add(starPoints);

    // Asteroid Belt (InstancedMesh between Mars and Jupiter)
    const beltCount = 260;
    const asteroidGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0x8e8378,
      roughness: 0.88,
      metalness: 0.08,
    });
    geometries.push(asteroidGeo);
    materials.push(asteroidMat);
    const asteroidBelt = new THREE.InstancedMesh(asteroidGeo, asteroidMat, beltCount);
    const dummy = new THREE.Object3D();
    const instCol = new THREE.Color();
    for (let i = 0; i < beltCount; i++) {
      const angle = (i / beltCount) * Math.PI * 2;
      const dist = 16.9 + ((i * 29.1) % 1) * 2.2;
      dummy.position.set(
        Math.cos(angle) * dist,
        (((i * 11.7) % 1) - 0.5) * 0.7,
        Math.sin(angle) * dist
      );
      dummy.rotation.set(i * 0.5, i * 0.9, i * 0.3);
      const sc = 0.6 + ((i * 17.3) % 1) * 0.75;
      dummy.scale.set(sc, sc * 0.82, sc);
      dummy.updateMatrix();
      asteroidBelt.setMatrixAt(i, dummy.matrix);
      instCol.setHSL(0.08, 0.14, 0.4 + ((i * 7) % 10) * 0.02);
      asteroidBelt.setColorAt(i, instCol);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    asteroidBelt.computeBoundingSphere();
    scene.add(asteroidBelt);

    // Toggleable Vedic Rashi Ecliptic 12-Sign Ring
    const rashiGroup = new THREE.Group();
    const rashiRadius = 43.2;
    const rashiPts: THREE.Vector3[] = [];
    for (let s = 0; s < 144; s++) {
      const a = (s / 144) * Math.PI * 2;
      rashiPts.push(new THREE.Vector3(Math.cos(a) * rashiRadius, 0, Math.sin(a) * rashiRadius));
    }
    const rashiRingGeo = new THREE.BufferGeometry().setFromPoints(rashiPts);
    const rashiRingMat = new THREE.LineBasicMaterial({
      color: 0xd8b45b,
      transparent: true,
      opacity: 0.42,
    });
    geometries.push(rashiRingGeo);
    materials.push(rashiRingMat);
    rashiGroup.add(new THREE.LineLoop(rashiRingGeo, rashiRingMat));

    const tickPositions: number[] = [];
    const rashiAnchors: { name: string; pos: THREE.Vector3 }[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      tickPositions.push(Math.cos(a) * (rashiRadius - 1.2), 0, Math.sin(a) * (rashiRadius - 1.2));
      tickPositions.push(Math.cos(a) * (rashiRadius + 1.2), 0, Math.sin(a) * (rashiRadius + 1.2));
      const midAngle = a + Math.PI / 12;
      rashiAnchors.push({
        name: VEDIC_RASHIS[i],
        pos: new THREE.Vector3(Math.cos(midAngle) * rashiRadius, 0.35, Math.sin(midAngle) * rashiRadius),
      });
    }
    const rashiTicksGeo = new THREE.BufferGeometry();
    rashiTicksGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
    const rashiTicksMat = new THREE.LineBasicMaterial({
      color: 0xffd66b,
      transparent: true,
      opacity: 0.55,
    });
    geometries.push(rashiTicksGeo);
    materials.push(rashiTicksMat);
    rashiGroup.add(new THREE.LineSegments(rashiTicksGeo, rashiTicksMat));
    scene.add(rashiGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Volumetric Photosphere Sun ShaderMaterial + Corona Rim + Radial Glow Sprite
    const sunSurfaceShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vPos;
        varying vec3 vNormal;
        void main() {
          vPos = position;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        varying vec3 vNormal;
        uniform float uTime;
        void main() {
          float g1 = sin(vPos.x * 2.8 + uTime * 1.1) * cos(vPos.y * 2.8 - uTime * 0.9) * sin(vPos.z * 2.8 + uTime * 0.7);
          float g2 = sin(vPos.x * 6.5 - uTime * 1.8) * sin(vPos.z * 6.5 + uTime * 1.5);
          float cell = clamp(0.55 + g1 * 0.35 + g2 * 0.18, 0.0, 1.0);
          vec3 core = vec3(1.0, 0.93, 0.62);
          vec3 mid = vec3(1.0, 0.58, 0.14);
          vec3 dark = vec3(0.76, 0.24, 0.04);
          vec3 col = mix(dark, mid, smoothstep(0.15, 0.65, cell));
          col = mix(col, core, smoothstep(0.65, 1.0, cell));
          float limb = pow(max(0.15, abs(vNormal.z)), 0.45);
          gl_FragColor = vec4(col * (0.85 + 0.3 * limb), 1.0);
        }
      `,
    });
    materials.push(sunSurfaceShaderMat);

    const coronaShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#FFB84D') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float uTime;
        uniform vec3 uColor;
        void main() {
          float rim = pow(1.0 - abs(vNormal.z), 2.3);
          float pulse = 0.86 + 0.14 * sin(uTime * 2.1 + vPos.y * 1.6 + vPos.x * 1.4);
          gl_FragColor = vec4(uColor * pulse, rim * 0.62);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
    });
    materials.push(coronaShaderMat);

    const sunGlowTex = makeSunGlowTexture();
    textures.push(sunGlowTex);
    const sunSpriteMat = new THREE.SpriteMaterial({
      map: sunGlowTex,
      color: 0xffc66e,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(sunSpriteMat);
    const sunGlowSprite = new THREE.Sprite(sunSpriteMat);
    sunGlowSprite.scale.set(13.5, 13.5, 1);
    scene.add(sunGlowSprite);

    const makeAtmosphereMat = (hex: string) => {
      const m = new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(hex) } },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          varying vec3 vView;
          uniform vec3 uColor;
          void main() {
            float rim = pow(1.0 - max(0.0, dot(vView, vNormal)), 3.2);
            gl_FragColor = vec4(uColor, rim * 0.55);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      materials.push(m);
      return m;
    };

    // Planetary Systems & Orbital Paths
    const bodyNodes = new Map<
      SolarBodyId,
      {
        spec: SolarBodySpec;
        orbitGroup: THREE.Group;
        spinGroup: THREE.Group;
        planetMesh: THREE.Mesh;
        hitMesh: THREE.Mesh;
        ringLine?: THREE.LineLoop;
        selectionHalo: THREE.Mesh;
        moonGroup?: THREE.Group;
        angle: number;
      }
    >();

    const hitTargets: THREE.Mesh[] = [];
    const orbitGroupMaster = new THREE.Group();
    scene.add(orbitGroupMaster);

    SOLAR_SYSTEM_BODIES.forEach((spec, idx) => {
      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);

      const spinGroup = new THREE.Group();
      spinGroup.position.set(spec.orbitRadius, 0, 0);
      spinGroup.rotation.z = spec.tiltRad;
      orbitGroup.add(spinGroup);

      const { albedo, bump } = makePlanetTextures(spec, maxAniso);
      textures.push(albedo, bump);

      const segs = spec.id === 'sun' || spec.id === 'jupiter' || spec.id === 'saturn' ? 42 : 36;
      const sphereGeo = new THREE.SphereGeometry(spec.radius, segs, 28);
      geometries.push(sphereGeo);

      const planetMat =
        spec.id === 'sun'
          ? sunSurfaceShaderMat
          : new THREE.MeshStandardMaterial({
              map: albedo,
              bumpMap: bump,
              bumpScale: spec.category === 'Terrestrial' ? 0.035 : 0.012,
              roughness: spec.category === 'Terrestrial' ? 0.78 : 0.58,
              metalness: 0.05,
            });
      if (spec.id !== 'sun') materials.push(planetMat);

      const planetMesh = new THREE.Mesh(sphereGeo, planetMat);
      spinGroup.add(planetMesh);

      if (spec.id === 'sun') {
        const coronaGeo = new THREE.SphereGeometry(spec.radius * 1.24, 32, 24);
        geometries.push(coronaGeo);
        spinGroup.add(new THREE.Mesh(coronaGeo, coronaShaderMat));
      } else if (spec.atmosphereHex) {
        const atmoGeo = new THREE.SphereGeometry(spec.radius * 1.07, 32, 24);
        geometries.push(atmoGeo);
        spinGroup.add(new THREE.Mesh(atmoGeo, makeAtmosphereMat(spec.atmosphereHex)));
      }

      if (spec.hasRing) {
        const innerR = spec.radius * 1.38;
        const outerR = spec.id === 'saturn' ? spec.radius * 2.42 : spec.radius * 1.72;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 64);
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const rDist = Math.sqrt(vx * vx + vy * vy);
          const t = (rDist - innerR) / (outerR - innerR);
          uv.setXY(i, t, 0.5);
        }
        geometries.push(ringGeo);

        const ringTex = makeSaturnRingTexture(
          spec.id === 'saturn' ? 'rgba(232,210,165,0.88)' : 'rgba(130,225,240,0.45)',
          spec.id === 'saturn' ? 'rgba(182,155,112,0.55)' : 'rgba(90,190,210,0.22)'
        );
        textures.push(ringTex);

        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          side: THREE.DoubleSide,
          roughness: 0.72,
          depthWrite: false,
        });
        materials.push(ringMat);
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        spinGroup.add(ringMesh);
      }

      let moonGroup: THREE.Group | undefined;
      if (spec.hasMoon || spec.id === 'jupiter' || spec.id === 'saturn') {
        moonGroup = new THREE.Group();
        const count = spec.id === 'earth' ? 1 : 2;
        for (let mIdx = 0; mIdx < count; mIdx++) {
          const mRadius = spec.id === 'earth' ? 0.21 : 0.14;
          const mDist = spec.radius * (1.75 + mIdx * 0.55);
          const mAngle = mIdx * 2.1;
          const moonGeo = new THREE.SphereGeometry(mRadius, 14, 12);
          const moonMat = new THREE.MeshStandardMaterial({
            color: mIdx === 0 ? 0xd8dce4 : 0xcab99b,
            roughness: 0.88,
          });
          geometries.push(moonGeo);
          materials.push(moonMat);
          const moon = new THREE.Mesh(moonGeo, moonMat);
          moon.position.set(Math.cos(mAngle) * mDist, mIdx === 0 ? 0.14 : -0.1, Math.sin(mAngle) * mDist);
          moonGroup.add(moon);
        }
        spinGroup.add(moonGroup);
      }

      // Selection indicator halo
      const haloGeo = new THREE.RingGeometry(spec.radius * 1.34, spec.radius * 1.46, 48);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffd66b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      });
      geometries.push(haloGeo);
      materials.push(haloMat);
      const selectionHalo = new THREE.Mesh(haloGeo, haloMat);
      selectionHalo.rotation.x = Math.PI / 2;
      selectionHalo.visible = spec.id === stateRef.current.selectedId;
      spinGroup.add(selectionHalo);

      // Generous invisible pointer hit sphere
      const hitGeo = new THREE.SphereGeometry(Math.max(spec.radius * 1.65, 1.35), 14, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      geometries.push(hitGeo);
      materials.push(hitMat);
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { bodyId: spec.id };
      spinGroup.add(hitMesh);
      hitTargets.push(hitMesh);

      // Circular orbit ring
      let ringLine: THREE.LineLoop | undefined;
      if (spec.orbitRadius > 0) {
        const pts: THREE.Vector3[] = [];
        for (let s = 0; s < 108; s++) {
          const a = (s / 108) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * spec.orbitRadius, 0, Math.sin(a) * spec.orbitRadius));
        }
        const orbitLineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const orbitLineMat = new THREE.LineBasicMaterial({
          color: 0x3b4d78,
          transparent: true,
          opacity: 0.45,
        });
        geometries.push(orbitLineGeo);
        materials.push(orbitLineMat);
        ringLine = new THREE.LineLoop(orbitLineGeo, orbitLineMat);
        orbitGroupMaster.add(ringLine);
      }

      const startAngle = idx * 0.85;
      if (spec.orbitRadius > 0) {
        spinGroup.position.set(
          Math.cos(startAngle) * spec.orbitRadius,
          0,
          Math.sin(startAngle) * spec.orbitRadius
        );
      }

      bodyNodes.set(spec.id, {
        spec,
        orbitGroup,
        spinGroup,
        planetMesh,
        hitMesh,
        ringLine,
        selectionHalo,
        moonGroup,
        angle: startAngle,
      });
    });

    // DOM-managed 2D Projected Labels Layer (Zero React re-renders, zero backdrop-blur)
    const bodyLabelButtons = new Map<SolarBodyId, HTMLButtonElement>();
    const rashiLabelEls: { el: HTMLSpanElement; anchor: { name: string; pos: THREE.Vector3 } }[] = [];
    const labelsLayer = labelsLayerRef.current;
    if (labelsLayer) {
      labelsLayer.innerHTML = '';
      SOLAR_SYSTEM_BODIES.forEach((spec) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = spec.name;
        btn.className =
          'pointer-events-auto absolute top-0 left-0 -translate-x-1/2 -translate-y-full rounded-md bg-[rgba(8,13,32,0.88)] border border-white/20 px-2 py-0.5 font-mono text-[10px] text-white hover:border-solar-gold cursor-pointer whitespace-nowrap transition-colors';
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          stateRef.current.onSelectBody(spec.id);
        });
        labelsLayer.appendChild(btn);
        bodyLabelButtons.set(spec.id, btn);
      });

      rashiAnchors.forEach((anchor) => {
        const span = document.createElement('span');
        span.textContent = anchor.name;
        span.className =
          'pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 font-mono text-[9px] tracking-wider uppercase text-solar-gold/80 whitespace-nowrap';
        labelsLayer.appendChild(span);
        rashiLabelEls.push({ el: span, anchor });
      });
    }

    // Pointer Selection & Hover Feedback
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getPointerHits = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(hitTargets, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 8) return;
      const hits = getPointerHits(e.clientX, e.clientY);
      const hitId = hits[0]?.object?.userData?.bodyId as SolarBodyId | undefined;
      if (hitId) {
        stateRef.current.onSelectBody(hitId);
      }
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 60) return;
      lastHoverCheck = now;
      const hits = getPointerHits(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let frameId = 0;
    let isVisible = true;
    const startTs = performance.now();
    let lastFrameTs = startTs;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (isDisposed) return;
      if (!isVisible) {
        frameId = window.setTimeout(tick, 250);
        return;
      }

      const nowTs = performance.now();
      const rawDelta = Math.min((nowTs - lastFrameTs) / 1000, 0.1);
      lastFrameTs = nowTs;
      const elapsed = (nowTs - startTs) / 1000;
      sunSurfaceShaderMat.uniforms.uTime.value = elapsed;
      coronaShaderMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uTime.value = elapsed;

      const {
        paused: isPaused,
        speedMultiplier: speed,
        selectedId: curSel,
        showOrbits: orbitsVis,
        showRashiRing: rashiVis,
        showLabels: labelsVis,
        quality: qMode,
      } = stateRef.current;

      orbitGroupMaster.visible = orbitsVis;
      rashiGroup.visible = rashiVis;
      starMat.opacity = qMode === 'eco' ? 0.55 : 0.88;

      const motionStep = isPaused ? 0 : rawDelta * speed;
      asteroidBelt.rotation.y += motionStep * 0.035;

      bodyNodes.forEach((node, id) => {
        if (node.spec.orbitRadius > 0 && motionStep > 0) {
          node.angle += motionStep * node.spec.orbitSpeed * 0.35;
          node.spinGroup.position.set(
            Math.cos(node.angle) * node.spec.orbitRadius,
            0,
            Math.sin(node.angle) * node.spec.orbitRadius
          );
        }
        node.planetMesh.rotation.y += rawDelta * node.spec.rotationSpeed * (isPaused ? 0.15 : 1);
        if (node.moonGroup && motionStep > 0) {
          node.moonGroup.rotation.y += motionStep * 1.6;
        }
        const isSel = id === curSel;
        node.selectionHalo.visible = isSel;
        if (node.ringLine) {
          const lineMat = node.ringLine.material as THREE.LineBasicMaterial;
          lineMat.color.setHex(isSel ? 0xffd66b : 0x3b4d78);
          lineMat.opacity = isSel ? 0.85 : 0.42;
        }
      });

      // Camera Overview Reset vs Smooth Fly-to + Moving-Body Orbital Delta Tracking
      if (stateRef.current.cameraResetting) {
        controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 5, rawDelta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, 0, 5, rawDelta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, 0, 5, rawDelta);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, overviewCamPos.x, 4.5, rawDelta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, overviewCamPos.y, 4.5, rawDelta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, overviewCamPos.z, 4.5, rawDelta);
        if (camera.position.distanceTo(overviewCamPos) < 0.35) {
          stateRef.current.cameraResetting = false;
        }
      } else {
        const targetNode = bodyNodes.get(curSel);
        if (targetNode) {
          targetNode.spinGroup.getWorldPosition(_focusVec);

          if (stateRef.current.cameraFlyingToBody) {
            controls.target.x = THREE.MathUtils.damp(controls.target.x, _focusVec.x, 6, rawDelta);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, _focusVec.y, 6, rawDelta);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, _focusVec.z, 6, rawDelta);

            const distFactor = Math.max(targetNode.spec.radius * 4.5, 5.2);
            _offsetVec.set(distFactor * 0.85, distFactor * 0.55, distFactor * 0.95);
            _targetCameraPos.copy(_focusVec).add(_offsetVec);

            camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCameraPos.x, 4.5, rawDelta);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCameraPos.y, 4.5, rawDelta);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCameraPos.z, 4.5, rawDelta);

            if (camera.position.distanceTo(_targetCameraPos) < 0.3) {
              stateRef.current.cameraFlyingToBody = false;
              _prevFocusVec.copy(_focusVec);
              stateRef.current.hasPrevFocus = true;
            }
          } else if (stateRef.current.trackingSelected) {
            if (stateRef.current.hasPrevFocus) {
              _focusDelta.copy(_focusVec).sub(_prevFocusVec);
              controls.target.add(_focusDelta);
              camera.position.add(_focusDelta);
            }
            _prevFocusVec.copy(_focusVec);
            stateRef.current.hasPrevFocus = true;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected screen-space labels
      const curW = mount.clientWidth || width;
      const curH = mount.clientHeight || height;
      bodyNodes.forEach((node, id) => {
        const btn = bodyLabelButtons.get(id);
        if (!btn) return;
        if (!labelsVis) {
          btn.style.display = 'none';
          return;
        }
        node.spinGroup.getWorldPosition(_projVec);
        _projVec.y += node.spec.radius * 1.28 + 0.35;
        _projVec.project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          btn.style.display = 'none';
          return;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * curW;
        const sy = (-_projVec.y * 0.5 + 0.5) * curH;
        if (sx < 16 || sx > curW - 16 || sy < 16 || sy > curH - 16) {
          btn.style.display = 'none';
          return;
        }
        btn.style.display = 'block';
        btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        if (id === curSel) {
          btn.style.borderColor = '#FFD66B';
          btn.style.color = '#FFD66B';
        } else {
          btn.style.borderColor = 'rgba(255,255,255,0.22)';
          btn.style.color = '#FFFFFF';
        }
      });

      rashiLabelEls.forEach(({ el, anchor }) => {
        if (!labelsVis || !rashiVis) {
          el.style.display = 'none';
          return;
        }
        _projVec.copy(anchor.pos).project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          el.style.display = 'none';
          return;
        }
        const sx = (_projVec.x * 0.5 + 0.5) * curW;
        const sy = (-_projVec.y * 0.5 + 0.5) * curH;
        if (sx < 12 || sx > curW - 12 || sy < 12 || sy > curH - 12) {
          el.style.display = 'none';
          return;
        }
        el.style.display = 'block';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      });

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
          })
        : null;
    observer?.observe(mount);

    const handleResize = () => {
      if (!mount || isDisposed) return;
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(360, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(mount);
    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget?.dispose();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [onWebGLUnavailable]);

  return (
    <div className="relative w-full h-full min-h-[380px] sm:min-h-[480px] lg:min-h-[560px]">
      <div
        ref={containerRef}
        className="w-full h-full min-h-[380px] sm:min-h-[480px] lg:min-h-[560px]"
        aria-label="Interactive 3D Solar System Explorer"
      />
      <div
        ref={labelsLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      />
    </div>
  );
};

export default SolarSystem3D;
