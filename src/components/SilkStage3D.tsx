"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { Flame, Pause, Play, RotateCcw, Sun, Sunset } from "lucide-react";

type LightPreset = "daylight" | "gold" | "evening";

export interface SilkStage3DProps {
  imageSrc: string;
  alt: string;
  colorHex: string;
  bumpTextureSrc?: string;
  className?: string;
}

const LIGHT_PRESETS: Array<{
  id: LightPreset;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "daylight", label: "Daylight", icon: Sun },
  { id: "gold", label: "Warm Gold", icon: Flame },
  { id: "evening", label: "Evening", icon: Sunset },
];

export function SilkStage3D({
  imageSrc,
  alt,
  colorHex,
  bumpTextureSrc = "/images/textures/banarasi-zari-weave.jpg",
  className = "",
}: SilkStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lightPreset, setLightPreset] = useState<LightPreset>("gold");
  const [breezeOn, setBreezeOn] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const breezeRef = useRef<boolean>(breezeOn);
  const targetRotRef = useRef({ x: 0.04, y: -0.16 });
  const currentRotRef = useRef({ x: 0.04, y: -0.16 });
  const pointerPosRef = useRef({ x: 0, y: 0 });
  const textureLoaderRef = useRef<THREE.TextureLoader | null>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const activeMapRef = useRef<THREE.Texture | null>(null);
  const bumpMapRef = useRef<THREE.Texture | null>(null);
  const sceneLightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    rim: THREE.PointLight;
    fill: THREE.PointLight;
  } | null>(null);

  useEffect(() => {
    const lights = sceneLightsRef.current;
    if (!lights) return;
    if (lightPreset === "daylight") {
      lights.ambient.intensity = 1.25;
      lights.ambient.color.set("#ffffff");
      lights.key.intensity = 1.9;
      lights.key.color.set("#fffaf0");
      lights.rim.intensity = 1.6;
      lights.rim.color.set("#ffe6b3");
      lights.fill.intensity = 1.1;
      lights.fill.color.set("#e8f0ff");
    } else if (lightPreset === "gold") {
      lights.ambient.intensity = 0.85;
      lights.ambient.color.set("#fff5e6");
      lights.key.intensity = 2.1;
      lights.key.color.set("#ffe4b5");
      lights.rim.intensity = 3.2;
      lights.rim.color.set("#f2b84b");
      lights.fill.intensity = 0.9;
      lights.fill.color.set("#d4a24c");
    } else {
      lights.ambient.intensity = 0.55;
      lights.ambient.color.set("#ffe4cc");
      lights.key.intensity = 1.65;
      lights.key.color.set("#ffb86c");
      lights.rim.intensity = 3.6;
      lights.rim.color.set("#ff9b42");
      lights.fill.intensity = 0.7;
      lights.fill.color.set("#a84a68");
    }
  }, [lightPreset]);

  useEffect(() => {
    breezeRef.current = breezeOn;
  }, [breezeOn]);

  useEffect(() => {
    const loader = textureLoaderRef.current;
    const mat = materialRef.current;
    if (!loader || !mat) return;
    let cancelled = false;
    loader.load(imageSrc, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const prev = activeMapRef.current;
      activeMapRef.current = tex;
      mat.map = tex;
      mat.sheenColor = new THREE.Color(colorHex).lerp(new THREE.Color("#f5d796"), 0.55);
      mat.needsUpdate = true;
      if (prev) prev.dispose();
    });
    return () => {
      cancelled = true;
    };
  }, [imageSrc, colorHex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 420);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      30,
      (container.clientWidth || 560) / Math.max(1, container.clientHeight || 420),
      0.1,
      50
    );
    camera.position.set(0, 0, 5.1);

    const ambient = new THREE.AmbientLight("#fff5e6", 0.85);
    const key = new THREE.DirectionalLight("#ffe4b5", 2.1);
    key.position.set(3.2, 4.2, 5.2);
    const rim = new THREE.PointLight("#f2b84b", 3.2, 18);
    rim.position.set(-3.4, 1.8, 3.2);
    const fill = new THREE.PointLight("#d4a24c", 0.9, 16);
    fill.position.set(2.5, -2.8, 3.4);
    scene.add(ambient, key, rim, fill);
    sceneLightsRef.current = { ambient, key, rim, fill };

    const clothGeo = new THREE.PlaneGeometry(4.9, 4.6, 64, 64);
    const basePositions = new Float32Array(clothGeo.attributes.position.array);

    const loader = new THREE.TextureLoader();
    textureLoaderRef.current = loader;

    const clothMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ffffff"),
      roughness: 0.36,
      metalness: 0.22,
      sheen: 1.0,
      sheenRoughness: 0.34,
      sheenColor: new THREE.Color(colorHex).lerp(new THREE.Color("#f5d796"), 0.55),
      clearcoat: 0.16,
      clearcoatRoughness: 0.42,
      side: THREE.DoubleSide,
    });
    materialRef.current = clothMat;

    loader.load(imageSrc, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      activeMapRef.current = tex;
      clothMat.map = tex;
      clothMat.needsUpdate = true;
    });

    loader.load(
      bumpTextureSrc,
      (bumpTex) => {
        bumpTex.wrapS = THREE.RepeatWrapping;
        bumpTex.wrapT = THREE.RepeatWrapping;
        bumpTex.repeat.set(2, 2);
        bumpMapRef.current = bumpTex;
        clothMat.bumpMap = bumpTex;
        clothMat.bumpScale = 0.04;
        clothMat.needsUpdate = true;
      },
      undefined,
      () => {}
    );

    const clothGroup = new THREE.Group();
    clothGroup.add(new THREE.Mesh(clothGeo, clothMat));
    scene.add(clothGroup);

    const moteCount = 64;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 7.2;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 2.6 - 0.6;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: "#ecc373",
      size: 0.032,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    let rafId = 0;
    let t = 0;
    let lastTime = performance.now();

    const animateFrame = (now: number) => {
      rafId = requestAnimationFrame(animateFrame);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!prefersReducedMotion && breezeRef.current) t += dt;

      const posAttr = clothGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const px = pointerPosRef.current.x * 1.6;
      const py = pointerPosRef.current.y * 1.8;

      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const wave1 = Math.sin(bx * 1.65 + by * 0.45 + t * 1.35) * 0.14;
        const wave2 = Math.cos(by * 1.35 - bx * 0.55 + t * 0.95) * 0.085;
        const micro = Math.sin(bx * 3.8 - t * 2.1) * 0.02;
        const dx = bx - px;
        const dy = by - py;
        const ripple = Math.exp(-(dx * dx + dy * dy) * 1.1) * 0.12;
        arr[i + 2] = wave1 + wave2 + micro + ripple;
      }
      posAttr.needsUpdate = true;
      clothGeo.computeVertexNormals();

      const targetY =
        targetRotRef.current.y +
        (!prefersReducedMotion && breezeRef.current ? Math.sin(t * 0.45) * 0.06 : 0);
      const targetX =
        targetRotRef.current.x +
        (!prefersReducedMotion && breezeRef.current ? Math.cos(t * 0.35) * 0.025 : 0);

      currentRotRef.current.x += (targetX - currentRotRef.current.x) * 0.09;
      currentRotRef.current.y += (targetY - currentRotRef.current.y) * 0.09;
      clothGroup.rotation.x = currentRotRef.current.x;
      clothGroup.rotation.y = currentRotRef.current.y;
      rim.position.x = -3.0 + Math.sin(t * 0.6) * 1.4;
      motes.rotation.y = t * 0.04;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animateFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      clothGeo.dispose();
      clothMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      if (activeMapRef.current) activeMapRef.current.dispose();
      if (bumpMapRef.current) bumpMapRef.current.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      materialRef.current = null;
      sceneLightsRef.current = null;
      textureLoaderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dragState = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { active: true, pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerPosRef.current = {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      y: -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1),
    };
    const st = dragState.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    targetRotRef.current.y = Math.max(-0.78, Math.min(0.78, targetRotRef.current.y + dx * 0.0075));
    targetRotRef.current.x = Math.max(-0.42, Math.min(0.42, targetRotRef.current.x + dy * 0.0065));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState.current.pointerId === e.pointerId) {
      dragState.current.active = false;
      setIsDragging(false);
    }
  };

  if (webglFailed) {
    return (
      <div className={`relative overflow-hidden rounded-[18px] bg-surface border border-line ${className}`}>
        <Image src={imageSrc} alt={alt} fill priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative overflow-hidden rounded-[18px] border border-[#D4A24C]/35 select-none touch-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
      style={{
        background: "radial-gradient(circle at 50% 42%, #291b14 0%, #140d0a 65%, #090605 100%)",
      }}
    >
      <div ref={containerRef} className="w-full h-full" />

      <div className="pointer-events-none absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#D4A24C]/30 text-[11px] font-medium text-[#F7ECDC]/90">
        Drag to tilt silk
      </div>

      <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-md border border-[#D4A24C]/30">
          {LIGHT_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const active = lightPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setLightPreset(preset.id)}
                aria-pressed={active}
                className={`btn-tactile h-7 px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  active ? "bg-[#ECC373] text-[#140D0A]" : "text-[#F7ECDC]/80 hover:text-white"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden sm:inline">{preset.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-md border border-[#D4A24C]/30">
          <button
            type="button"
            onClick={() => setBreezeOn((v) => !v)}
            aria-label={breezeOn ? "Pause silk breeze" : "Play silk breeze"}
            className="btn-tactile w-7 h-7 rounded-full flex items-center justify-center text-[#F7ECDC] hover:bg-white/10 cursor-pointer"
          >
            {breezeOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              targetRotRef.current = { x: 0.04, y: -0.16 };
            }}
            aria-label="Reset 3D view"
            className="btn-tactile w-7 h-7 rounded-full flex items-center justify-center text-[#F7ECDC] hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
