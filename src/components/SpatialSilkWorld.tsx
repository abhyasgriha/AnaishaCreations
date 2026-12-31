"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

function createFeatheredSilkAlpha(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.12,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.62, "#d8d8d8");
    grad.addColorStop(0.86, "#444444");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function SpatialSilkWorld() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const prefersReduced =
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
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    host.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60
    );
    camera.position.set(0, 0, 10.5);

    const ambient = new THREE.AmbientLight("#fff8ee", 1.25);
    const keyLight = new THREE.DirectionalLight("#fff0d4", 2.0);
    keyLight.position.set(4, 6, 8);
    const goldRim = new THREE.PointLight("#e5b14c", 3.2, 28);
    goldRim.position.set(-5, 3, 5);
    const warmFill = new THREE.PointLight("#b62c34", 1.8, 24);
    warmFill.position.set(5, -3, 4);
    scene.add(ambient, keyLight, goldRim, warmFill);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const alphaMap = createFeatheredSilkAlpha();
    loadedTextures.push(alphaMap);

    const drapeSpecs = [
      {
        src: "/images/products/katan-red.jpg",
        pos: [-5.6, 1.5, -2.4],
        rot: [0.14, 0.36, -0.22],
        w: 5.4,
        h: 7.4,
        sheen: "#f2c97d",
      },
      {
        src: "/images/products/tissue-gold.jpg",
        pos: [5.8, -0.7, -2.8],
        rot: [-0.1, -0.34, 0.18],
        w: 5.4,
        h: 7.4,
        sheen: "#f7dfa4",
      },
      {
        src: "/images/products/georgette-emerald.jpg",
        pos: [-4.8, -5.8, -3.4],
        rot: [0.16, 0.28, 0.25],
        w: 5.8,
        h: 7.6,
        sheen: "#d8b464",
      },
    ];

    const drapes: Array<{
      geo: THREE.PlaneGeometry;
      basePos: Float32Array;
      mat: THREE.MeshPhysicalMaterial;
      phase: number;
    }> = [];

    drapeSpecs.forEach((spec, idx) => {
      const geo = new THREE.PlaneGeometry(spec.w, spec.h, 28, 44);
      const basePos = new Float32Array(geo.attributes.position.array);
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#ffffff"),
        alphaMap,
        transparent: true,
        opacity: 0.22,
        roughness: 0.42,
        metalness: 0.18,
        sheen: 1.0,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(spec.sheen),
        clearcoat: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      loader.load(spec.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        loadedTextures.push(tex);
        mat.map = tex;
        mat.needsUpdate = true;
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      worldGroup.add(mesh);
      drapes.push({ geo, basePos, mat, phase: idx * 2.2 });
    });

    loader.load(
      "/images/textures/banarasi-zari-weave.jpg",
      (bumpTex) => {
        bumpTex.wrapS = THREE.RepeatWrapping;
        bumpTex.wrapT = THREE.RepeatWrapping;
        bumpTex.repeat.set(2, 3);
        loadedTextures.push(bumpTex);
        drapes.forEach((d) => {
          d.mat.bumpMap = bumpTex;
          d.mat.bumpScale = 0.04;
          d.mat.needsUpdate = true;
        });
      },
      undefined,
      () => {}
    );

    const threadMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#d4a24c"),
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.24,
    });
    const threadGeos: THREE.TubeGeometry[] = [];
    const threadMeshes: THREE.Mesh[] = [];

    const threadCurves = [
      [
        new THREE.Vector3(-9, 3.8, -3.5),
        new THREE.Vector3(-3, 2.2, -2.5),
        new THREE.Vector3(3, 3.1, -3.2),
        new THREE.Vector3(9, 1.5, -2.8),
      ],
      [
        new THREE.Vector3(-9, -1.8, -3.0),
        new THREE.Vector3(-2.5, -3.2, -2.2),
        new THREE.Vector3(3.5, -1.6, -2.9),
        new THREE.Vector3(9, -3.4, -3.4),
      ],
    ];

    threadCurves.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tGeo = new THREE.TubeGeometry(curve, 64, 0.014, 8, false);
      const tMesh = new THREE.Mesh(tGeo, threadMat);
      threadGeos.push(tGeo);
      threadMeshes.push(tMesh);
      worldGroup.add(tMesh);
    });

    const moteCount = 110;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 18;
      motePos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2.2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: "#d4a24c",
      size: 0.045,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    worldGroup.add(motes);

    const syncTheme = () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      drapes.forEach((d) => {
        d.mat.opacity = isDark ? 0.34 : 0.22;
      });
      threadMat.opacity = isDark ? 0.34 : 0.22;
      moteMat.opacity = isDark ? 0.45 : 0.28;
      ambient.intensity = isDark ? 0.9 : 1.35;
    };
    syncTheme();

    const themeObs = new MutationObserver(syncTheme);
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let scrollTarget = 0;
    let scrollCurrent = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ty = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let t = 0;
    let last = performance.now();

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!prefersReduced) t += dt;

      scrollCurrent += (scrollTarget - scrollCurrent) * 0.055;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      camera.position.x = pointer.x * 0.45;
      camera.position.y = pointer.y * 0.35 - scrollCurrent * 2.8;
      camera.position.z = 10.5 - Math.sin(scrollCurrent * Math.PI) * 0.8;
      camera.lookAt(0, -scrollCurrent * 2.0, -2.5);

      if (!prefersReduced) {
        for (const d of drapes) {
          const pos = d.geo.attributes.position as THREE.BufferAttribute;
          const arr = pos.array as Float32Array;
          for (let i = 0; i < arr.length; i += 3) {
            const bx = d.basePos[i];
            const by = d.basePos[i + 1];
            arr[i + 2] =
              Math.sin(bx * 1.45 + by * 0.42 + t * 0.72 + d.phase) * 0.34 +
              Math.cos(by * 1.05 - bx * 0.35 + t * 0.55 + d.phase) * 0.16;
          }
          pos.needsUpdate = true;
          d.geo.computeVertexNormals();
        }
        threadMeshes.forEach((tm, i) => {
          tm.position.y = Math.sin(t * 0.45 + i * 1.7) * 0.18;
        });
        motes.rotation.y = t * 0.018 + scrollCurrent * 0.4;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      themeObs.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      drapes.forEach((d) => {
        d.geo.dispose();
        d.mat.dispose();
      });
      threadGeos.forEach((g) => g.dispose());
      threadMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      loadedTextures.forEach((tx) => tx.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
    />
  );
}
