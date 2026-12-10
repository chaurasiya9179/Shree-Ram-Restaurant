"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import * as THREE from "three";
import { Pause, Play, RotateCcw } from "lucide-react";

type CameraPreset = "royal" | "overhead" | "closeup";

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  royal: [0, 3.8, 5.1],
  overhead: [0, 6.2, 1.3],
  closeup: [1.6, 2.5, 3.4],
};

export function RoyalThaliScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [paused, setPaused] = useState(false);
  const [preset, setPreset] = useState<CameraPreset>("royal");
  const pausedRef = useRef(false);
  const presetRef = useRef<CameraPreset>("royal");
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const initializeScene = useCallback(() => {
    const container = mountRef.current;
    if (!container) return;

    // Wait for container to have dimensions
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) {
      // Retry after a short delay
      requestAnimationFrame(initializeScene);
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setPaused(true);
      pausedRef.current = true;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.error("WebGL initialization failed:", error);
      setWebglReady(false);
      return;
    }

    rendererRef.current = renderer;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(...PRESET_POSITIONS.royal);
    camera.lookAt(0, 0.1, 0);

    // Royal candlelit burgundy & antique gold lighting
    const ambientLight = new THREE.AmbientLight(0xffe8c2, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd4af37, 2.4, 18);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const diyaGlowLeft = new THREE.PointLight(0xff9b2f, 1.8, 7);
    diyaGlowLeft.position.set(-2.7, 0.9, 1.3);
    scene.add(diyaGlowLeft);

    const diyaGlowRight = new THREE.PointLight(0xff9b2f, 1.8, 7);
    diyaGlowRight.position.set(2.7, 0.9, 1.3);
    scene.add(diyaGlowRight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(resource: T): T => {
      disposables.push(resource);
      return resource;
    };

    const brassMaterial = track(
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.82,
        roughness: 0.24,
      })
    );
    const antiqueBrassMaterial = track(
      new THREE.MeshStandardMaterial({
        color: 0xa67c2e,
        metalness: 0.78,
        roughness: 0.34,
      })
    );
    const burgundyVelvetMaterial = track(
      new THREE.MeshStandardMaterial({
        color: 0x430816,
        metalness: 0.12,
        roughness: 0.85,
      })
    );
    const goldLeafMaterial = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.95,
        roughness: 0.1,
      })
    );

    // Main thali (large brass plate)
    const thaliGroup = new THREE.Group();
    const thaliBaseGeo = track(
      new THREE.CylinderGeometry(2.2, 2.2, 0.1, 64)
    );
    const thaliBase = new THREE.Mesh(thaliBaseGeo, brassMaterial);
    thaliBase.position.y = 0.05;
    thaliGroup.add(thaliBase);

    // Thali rim
    const thaliRimGeo = track(new THREE.TorusGeometry(2.2, 0.055, 16, 64));
    const thaliRim = new THREE.Mesh(thaliRimGeo, brassMaterial);
    thaliRim.rotation.x = Math.PI / 2;
    thaliRim.position.y = 0.1;
    thaliGroup.add(thaliRim);

    // Central raised platform for main dish
    const centerPlatformGeo = track(
      new THREE.CylinderGeometry(0.7, 0.7, 0.08, 32)
    );
    const centerPlatform = new THREE.Mesh(
      centerPlatformGeo,
      burgundyVelvetMaterial
    );
    centerPlatform.position.y = 0.14;
    thaliGroup.add(centerPlatform);

    // Gold leaf accent ring on platform
    const accentRingGeo = track(new THREE.TorusGeometry(0.68, 0.018, 12, 48));
    const accentRing = new THREE.Mesh(accentRingGeo, goldLeafMaterial);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.18;
    thaliGroup.add(accentRing);

    // Royal halo behind thali
    const haloGeo = track(new THREE.RingGeometry(2.6, 2.85, 64));
    const haloMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      })
    );
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.02;
    thaliGroup.add(halo);

    scene.add(thaliGroup);

    // 6 Katoris (small bowls) arranged in circle
    const katoriColors = [
      0xe8c547, // Dal / Turmeric
      0xd4a574, // Aloo / Potato
      0x8fbc8f, // Subzi / Mixed veg
      0x15803d, // Palak / Mint
      0xfef3c7, // Raita / Rasmalai
      0xb45309, // Chana / Gravy
      0x9a3412, // Gulab Jamun
    ];

    const bowlGeo = track(new THREE.CylinderGeometry(0.32, 0.24, 0.24, 32));
    const bowlRimGeo = track(new THREE.TorusGeometry(0.315, 0.022, 12, 32));
    const foodGeo = track(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 28));

    katoriColors.forEach((hex, index) => {
      const angle = (index / katoriColors.length) * Math.PI * 2 - Math.PI / 2;
      const radius = 1.26;
      const katoriGroup = new THREE.Group();
      katoriGroup.position.set(
        Math.cos(angle) * radius,
        0.14,
        Math.sin(angle) * radius
      );

      const bowl = new THREE.Mesh(bowlGeo, antiqueBrassMaterial);
      katoriGroup.add(bowl);

      const rim = new THREE.Mesh(bowlRimGeo, brassMaterial);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.12;
      katoriGroup.add(rim);

      const dishMat = track(
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.35,
          metalness: 0.05,
        })
      );
      const dish = new THREE.Mesh(foodGeo, dishMat);
      dish.position.y = 0.095;
      katoriGroup.add(dish);

      thaliGroup.add(katoriGroup);
    });

    // Flanking brass diyas with warm flames
    const diyaGeo = track(new THREE.CylinderGeometry(0.22, 0.14, 0.14, 24));
    const flameGeo = track(new THREE.ConeGeometry(0.07, 0.22, 16));
    const flameMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
      })
    );

    const flames: THREE.Mesh[] = [];
    [-2.7, 2.7].forEach((xPos) => {
      const diya = new THREE.Mesh(diyaGeo, brassMaterial);
      diya.position.set(xPos, 0.0, 1.3);
      scene.add(diya);

      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(xPos, 0.18, 1.3);
      scene.add(flame);
      flames.push(flame);
    });

    // Floating warm gold saffron/sparkle dust particles
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = Math.random() * 4.2 + 0.1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        color: 0xf4e1ac,
        size: 0.055,
        transparent: true,
        opacity: 0.72,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer parallax state
    let targetTiltX = 0;
    let targetTiltY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      targetTiltY = nx * 0.22;
      targetTiltX = ny * 0.12;
    };

    const handlePointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
    };

    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !renderer) return;
      const w = Math.max(280, entry.contentRect.width);
      const h = Math.max(260, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3(...PRESET_POSITIONS.royal);

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const targetCoords = PRESET_POSITIONS[presetRef.current];
      desiredCamPos.set(...targetCoords);
      camera.position.lerp(desiredCamPos, 0.06);
      camera.lookAt(0, 0.1, 0);

      if (!pausedRef.current) {
        thaliGroup.rotation.y += 0.0038;
        halo.rotation.z -= 0.0025;
        particles.rotation.y = elapsed * 0.03;

        flames.forEach((flame, idx) => {
          const pulse = 1 + Math.sin(elapsed * 7 + idx * 2) * 0.12;
          flame.scale.set(1, pulse, 1);
        });
      }

      thaliGroup.rotation.x += (targetTiltX - thaliGroup.rotation.x) * 0.05;
      thaliGroup.rotation.z += (-targetTiltY - thaliGroup.rotation.z) * 0.05;

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      disposables.forEach((item) => item.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  // Initialize scene on mount
  useEffect(() => {
    initializeScene();
  }, [initializeScene]);

  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-burgundy-900/80 via-burgundy-950/90 to-burgundy-950 shadow-royal sm:h-[440px] lg:h-[500px]"
    >
      {webglReady ? (
        <div
          ref={mountRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D Royal Vegetarian Brass Thali Showcase"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <Image
            src="/images/hero-royal-thali.svg"
            alt="Illustrative Royal Vegetarian Thali"
            width={400}
            height={225}
            className="h-64 w-auto object-contain"
          />
          <p className="mt-2 text-xs text-ivory-300">
            Interactive 3D view switched to static royal illustration on this device.
          </p>
        </div>
      )}

      {/* Subtle top badge */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-gold-400/40 bg-burgundy-950/80 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold-200 backdrop-blur-sm">
        3D Royal Thali Experience
      </div>

      {/* Camera & motion accessibility controls */}
      {webglReady && (
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-burgundy-950/85 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="p-1.5 rounded text-ivory-200 hover:text-gold-200 transition"
              aria-label={paused ? "Resume animation" : "Pause animation"}
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <span className="text-[10px] uppercase tracking-[0.15em] text-gold-300">
              {paused ? "Paused" : "Live"}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-gold-400/35 bg-burgundy-950/85 p-1 backdrop-blur-sm">
            {(["royal", "overhead", "closeup"] as CameraPreset[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={`px-2.5 py-1.5 rounded text-[10px] font-medium uppercase tracking-[0.1em] transition ${
                  preset === p
                    ? "bg-gold-400 text-burgundy-950"
                    : "text-ivory-200 hover:text-gold-200"
                }`}
                aria-label={`Camera: ${p}`}
                aria-pressed={preset === p}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-full border border-gold-400/35 bg-burgundy-950/85 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => {
                initializeScene();
              }}
              className="p-1.5 rounded text-ivory-200 hover:text-gold-200 transition"
              aria-label="Reset camera"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}