import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { buildHeroSanctuary, HeroSanctuaryRig } from '../three/heroSanctuaryBuilder';
import { SmartImage } from './SmartImage';

interface HeroSanctuary3DProps {
  className?: string;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen|angle.*swiftshader/i.test(renderer);
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function getCameraPreset(width: number, height: number): {
  position: THREE.Vector3;
  target: THREE.Vector3;
} {
  const aspect = height > 0 ? width / height : 1.78;
  if (aspect >= 1.45) {
    // Wide desktop: leave bright cream editorial space on left ~38%, ditto photo framing on right ~62%
    return {
      position: new THREE.Vector3(-1.55, 3.05, 5.55),
      target: new THREE.Vector3(-0.75, 0.34, 0.34),
    };
  }
  if (aspect >= 1.05) {
    return {
      position: new THREE.Vector3(-0.85, 3.25, 6.2),
      target: new THREE.Vector3(-0.15, 0.32, 0.38),
    };
  }
  // Portrait / mobile: center the sanctuary slab and ritual objects cleanly
  return {
    position: new THREE.Vector3(0.42, 3.45, 7.15),
    target: new THREE.Vector3(0.55, 0.25, 0.36),
  };
}

export const HeroSanctuary3D: React.FC<HeroSanctuary3DProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglFailed(true);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D sacred altar featuring Dakshinavarti Shankh, antique brass Diya, Shri Yantra, gemstone offering bowl, crystal Rudraksha mala, and sandalwood bracelet',
    );
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f5ee);
    scene.fog = new THREE.Fog(0xf8f5ee, 11.5, 24);

    // Subtle studio reflection environment for authentic brass, copper & gemstone sparkle
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const preset = getCameraPreset(width, height);
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 55);
    camera.position.copy(preset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(preset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = false; // Never hijack vertical page scroll on the hero banner
    controls.minPolarAngle = 0.42;
    controls.maxPolarAngle = Math.PI / 2 - 0.14;
    controls.minAzimuthAngle = -0.78;
    controls.maxAzimuthAngle = 0.68;
    controls.rotateSpeed = 0.65;
    controls.update();

    // Lighting rig matching the bright left-window sunlit photography
    const hemiLight = new THREE.HemisphereLight(0xf2f5fb, 0xd9c7b0, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d8, 2.15);
    keyLight.position.set(-5.2, 6.0, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.8;
      keyLight.shadow.camera.top = 4.0;
      keyLight.shadow.camera.bottom = -4.0;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      keyLight.shadow.radius = 2.5;
    }
    scene.add(keyLight);

    // Gentle cool-warm window fill from front-right so hammered brass & gems catch highlights
    const fillLight = new THREE.DirectionalLight(0xf8efe2, 0.62);
    fillLight.position.set(5.4, 3.4, 2.8);
    scene.add(fillLight);

    let softboxLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLight = new THREE.RectAreaLight(0xfff6e8, 1.35, 4.2, 3.0);
      softboxLight.position.set(-4.2, 3.6, 1.2);
      softboxLight.lookAt(0.6, 0.4, 0.3);
      scene.add(softboxLight);
    }

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const rig: HeroSanctuaryRig = buildHeroSanctuary(maxAnisotropy, isSoftwareGl);
    scene.add(rig.root);

    // Render-on-demand flag for reduced-motion accessibility
    let needsStaticRender = true;

    const onControlStart = () => {
      needsStaticRender = true;
    };
    controls.addEventListener('start', onControlStart);

    let lastWidth = width;
    const resizeObserver = new ResizeObserver(() => {
      const nextW = Math.max(container.clientWidth, 1);
      const nextH = Math.max(container.clientHeight, 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      const nextPreset = getCameraPreset(nextW, nextH);
      if (Math.abs(nextW - lastWidth) > 40) {
        lastWidth = nextW;
        camera.position.copy(nextPreset.position);
        controls.target.copy(nextPreset.target);
        controls.update();
      }
      needsStaticRender = true;
    });
    resizeObserver.observe(container);

    // First immediate frame
    const clock = new THREE.Clock();
    rig.update(0.2);
    renderer.render(scene, camera);

    // Pacing helper for software WebGL so rendering stays smooth without starving main thread
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const supportsFence = isSoftwareGl && typeof gl.fenceSync === 'function';
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;

    const scheduleNext = (cb: () => void) => {
      if (disposed) return;
      if (supportsFence) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const start = performance.now();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const signaled =
            !sync || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED;
          if (signaled || performance.now() - start >= 80) {
            if (sync) gl.deleteSync(sync);
            rafId = requestAnimationFrame(cb);
          } else {
            timeoutId = window.setTimeout(poll, 12);
          }
        };
        timeoutId = window.setTimeout(poll, 8);
      } else {
        rafId = requestAnimationFrame(cb);
      }
    };

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();

      controls.update();

      if (!reducedMotion) {
        rig.update(elapsed + 0.2);
        renderer.render(scene, camera);
      } else if (needsStaticRender) {
        renderer.render(scene, camera);
        needsStaticRender = false;
      }

      scheduleNext(tick);
    };

    scheduleNext(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      if (softboxLight) scene.remove(softboxLight);
      rig.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <SmartImage
        imageKey="heroSpiritual"
        alt="AstroLogical Solutions™ curated collection of Rudraksha, natural gemstones, shankh, yantra, and brass puja essentials"
        className={`absolute inset-0 w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  return (
    <div className={`absolute inset-0 w-full h-full select-none ${className}`}>
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
};

export default HeroSanctuary3D;
