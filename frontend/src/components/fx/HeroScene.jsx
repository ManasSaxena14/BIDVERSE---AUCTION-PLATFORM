import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../lib/env';

/**
 * Real-time 3D hero.
 *
 *  - variant="gavel": a polished gold gavel that periodically strikes its
 *    sound block (impact flash, shock-ring, sparks, camera shake).
 *  - variant="orbit": a spinning gold medal, used on the auth screens.
 *
 * Both share orbiting coins, gems and a dust field. The loop only runs while
 * the canvas is on screen and the tab is visible; everything is disposed on
 * unmount. This module is imported lazily so three.js never blocks first paint.
 */

const GOLD = 0xfacc15;
const REST_ANGLE = 0.95;

const makeMaterials = () => ({
  gold: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }),
  darkGold: new THREE.MeshStandardMaterial({ color: 0xa16207, metalness: 1, roughness: 0.32, envMapIntensity: 1.2 }),
  ebony: new THREE.MeshPhysicalMaterial({
    color: 0x0d0906, metalness: 0.35, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1,
  }),
  gem: new THREE.MeshStandardMaterial({
    color: 0x8b5cf6, emissive: 0x4c1d95, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.15, flatShading: true,
  }),
  gemCyan: new THREE.MeshStandardMaterial({
    color: 0x06b6d4, emissive: 0x0e7490, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.15, flatShading: true,
  }),
});

/* ---------------------------------------------------------------- gavel */

const buildGavel = (m) => {
  const stage = new THREE.Group();
  const HANDLE_LEN = 2.4;

  // Pivot = the "hand". Everything swings around it.
  const pivot = new THREE.Group();
  pivot.position.set(-1.9, 0.35, 0);
  stage.add(pivot);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, HANDLE_LEN + 0.6, 32), m.ebony);
  handle.rotation.z = Math.PI / 2;
  handle.position.x = (HANDLE_LEN - 0.6) / 2;
  pivot.add(handle);

  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 32), m.gold);
  pommel.position.x = -0.6;
  pivot.add(pommel);

  [0.05, 0.38].forEach((x) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 16, 48), m.gold);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = x;
    pivot.add(ring);
  });

  // Head: barrel axis is local Y, so the end face is what meets the block.
  const head = new THREE.Group();
  head.position.x = HANDLE_LEN;
  pivot.add(head);

  head.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 64), m.gold));
  [-0.62, 0.62].forEach((y) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.13, 64), m.darkGold);
    band.position.y = y;
    head.add(band);
  });
  const centerBand = new THREE.Mesh(new THREE.CylinderGeometry(0.515, 0.515, 0.22, 64), m.ebony);
  head.add(centerBand);
  [-0.755, 0.755].forEach((y, i) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(i ? 0.42 : 0.52, i ? 0.52 : 0.42, 0.06, 64), m.gold);
    cap.position.y = y;
    head.add(cap);
  });

  // Sound block directly under the strike position (head bottom face = -0.75).
  const block = new THREE.Group();
  block.position.set(HANDLE_LEN - 1.9, 0.35 - 0.75 - 0.2, 0);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.4, 64), m.ebony);
  block.add(slab);
  const inlay = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.035, 16, 96), m.gold);
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = 0.2;
  block.add(inlay);
  stage.add(block);

  const strikePoint = new THREE.Vector3(block.position.x, block.position.y + 0.2, 0);
  return { stage, pivot, block, strikePoint };
};

/* ---------------------------------------------------------------- medal */

const buildMedal = (m) => {
  const stage = new THREE.Group();
  const medal = new THREE.Group();

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 96), m.gold);
  disc.rotation.x = Math.PI / 2;
  medal.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.1, 24, 128), m.darkGold);
  medal.add(rim);

  const inset = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.26, 96), m.ebony);
  inset.rotation.x = Math.PI / 2;
  medal.add(inset);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 16, 128), m.gold);
  innerRing.position.z = 0.14;
  medal.add(innerRing);

  // Five-point star, extruded + bevelled.
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 0.78 : 0.34;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();
  const starMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(star, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4 }),
    m.gold,
  );
  starMesh.position.z = 0.1;
  medal.add(starMesh);
  const starBack = starMesh.clone();
  starBack.rotation.y = Math.PI;
  starBack.position.z = -0.1;
  medal.add(starBack);

  stage.add(medal);
  return { stage, medal };
};

/* ------------------------------------------------------- shared set-dressing */

const buildCoins = (m, count) => {
  const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.06, 48);
  const mesh = new THREE.InstancedMesh(geo, m.gold, count);
  const seeds = Array.from({ length: count }, (_, i) => ({
    radius: 3.2 + Math.random() * 2.4,
    angle: (i / count) * Math.PI * 2,
    speed: 0.12 + Math.random() * 0.18,
    height: (Math.random() - 0.5) * 3.2,
    bob: Math.random() * Math.PI * 2,
    spin: 0.4 + Math.random() * 1.1,
    scale: 0.7 + Math.random() * 0.8,
  }));
  return { mesh, seeds };
};

const buildGems = (m, count) => {
  const geo = new THREE.OctahedronGeometry(0.24, 0);
  const meshes = [new THREE.InstancedMesh(geo, m.gem, Math.ceil(count / 2)), new THREE.InstancedMesh(geo, m.gemCyan, Math.floor(count / 2))];
  const seeds = meshes.map((mesh) =>
    Array.from({ length: mesh.count }, () => ({
      radius: 2.6 + Math.random() * 3,
      angle: Math.random() * Math.PI * 2,
      speed: 0.1 + Math.random() * 0.2,
      height: (Math.random() - 0.5) * 3.6,
      bob: Math.random() * Math.PI * 2,
      spin: 0.5 + Math.random() * 1.2,
      scale: 0.6 + Math.random() * 0.9,
    })),
  );
  return { meshes, seeds };
};

const buildDust = (count) => {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const tint = [new THREE.Color(GOLD), new THREE.Color(0xffffff), new THREE.Color(0x8b5cf6)];
  for (let i = 0; i < count; i += 1) {
    const r = 3 + Math.random() * 9;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
    positions[i * 3 + 2] = r * Math.cos(phi) - 2;
    const c = tint[Math.random() < 0.65 ? 0 : Math.random() < 0.6 ? 1 : 2];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.045, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
};

const SPARK_COUNT = 70;
const buildSparks = () => {
  const positions = new Float32Array(SPARK_COUNT * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xfde68a, size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, velocities: new Float32Array(SPARK_COUNT * 3) };
};

/* -------------------------------------------------------------- component */

const HeroScene = ({ variant = 'gavel', className = '' }) => {
  const mountRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reduced = prefersReducedMotion();
    const isGavel = variant === 'gavel';
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const BASE_Z = 12;
    camera.position.set(0, 0.6, BASE_Z);

    // Lighting: warm key, violet rim, flash light used on impact.
    const key = new THREE.DirectionalLight(0xfff1c2, 2.2);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0x8b5cf6, 60, 20, 2);
    rim.position.set(-5, 2, -3);
    scene.add(rim);
    const flash = new THREE.PointLight(0xfacc15, 0, 12, 2);
    scene.add(flash);

    const materials = makeMaterials();
    const world = new THREE.Group();
    scene.add(world);

    const hero = isGavel ? buildGavel(materials) : buildMedal(materials);
    if (isGavel) hero.stage.position.set(0.4, -1.0, 0);
    world.add(hero.stage);

    const coinCount = isMobile ? 6 : 11;
    const gemCount = isMobile ? 6 : 10;
    const coins = buildCoins(materials, coinCount);
    const gems = buildGems(materials, gemCount);
    const dust = buildDust(isMobile ? 160 : 380);
    world.add(coins.mesh, ...gems.meshes);
    scene.add(dust);

    // Impact effects (gavel only)
    let shockRing;
    let sparks;
    if (isGavel) {
      shockRing = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1, 96),
        new THREE.MeshBasicMaterial({
          color: GOLD, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
        }),
      );
      shockRing.rotation.x = -Math.PI / 2;
      shockRing.position.copy(hero.strikePoint).add(new THREE.Vector3(0, 0.02, 0));
      hero.stage.add(shockRing);

      sparks = buildSparks();
      sparks.points.position.copy(hero.strikePoint);
      hero.stage.add(sparks.points);
    }

    /* ---- animation state, driven by GSAP and read by the render loop ---- */
    const state = { angle: REST_ANGLE, shake: 0, ring: 0, flash: 0, squash: 0, sparkLife: 0 };
    const sparkVel = sparks?.velocities;

    const burst = () => {
      const pos = sparks.points.geometry.attributes.position;
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        pos.setXYZ(i, 0, 0, 0);
        const a = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.4;
        sparkVel[i * 3] = Math.cos(a) * speed;
        sparkVel[i * 3 + 1] = 1.2 + Math.random() * 3;
        sparkVel[i * 3 + 2] = Math.sin(a) * speed * 0.6;
      }
      pos.needsUpdate = true;
      state.sparkLife = 1;
    };

    let timeline;
    if (isGavel && !reduced) {
      timeline = gsap.timeline({ repeat: -1, repeatDelay: 1.1, delay: 1.2 });
      timeline
        .to(state, { angle: REST_ANGLE + 0.28, duration: 0.55, ease: 'power2.out' })
        .to(state, { angle: 0, duration: 0.17, ease: 'power4.in' })
        .add(() => {
          burst();
          gsap.fromTo(state, { ring: 0 }, { ring: 1, duration: 1.1, ease: 'power3.out' });
          gsap.fromTo(state, { flash: 1 }, { flash: 0, duration: 0.6, ease: 'power2.out' });
          gsap.fromTo(state, { shake: 1 }, { shake: 0, duration: 0.7, ease: 'power3.out' });
          gsap.fromTo(state, { squash: 1 }, { squash: 0, duration: 0.8, ease: 'elastic.out(1, 0.35)' });
        })
        .to(state, { angle: 0.32, duration: 0.28, ease: 'power2.out' })
        .to(state, { angle: REST_ANGLE, duration: 1.0, ease: 'power2.inOut' });
    }

    /* ---- input + sizing ---- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull the camera back on narrow containers so the hero never clips.
      camera.position.z = BASE_Z / Math.min(1, camera.aspect * 1.05);
      camera.updateProjectionMatrix();
      if (reduced) renderFrame(); // defined below; only invoked after setup completes
    };

    /* ---- per-frame update ---- */
    const dummy = new THREE.Object3D();
    const placeFloaters = (mesh, seeds, t) => {
      seeds.forEach((s, i) => {
        const a = s.angle + t * s.speed;
        dummy.position.set(Math.cos(a) * s.radius, s.height + Math.sin(t * 0.8 + s.bob) * 0.25, Math.sin(a) * s.radius * 0.55 - 1.5);
        dummy.rotation.set(t * s.spin, t * s.spin * 0.7, s.bob);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };

    let time = 0;
    const update = (dt) => {
      time += dt;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      world.rotation.y = pointer.x * 0.35 + Math.sin(time * 0.3) * 0.08 + window.scrollY * 0.0004;
      world.rotation.x = pointer.y * 0.12;

      if (isGavel) {
        hero.pivot.rotation.z = state.angle + (state.angle === REST_ANGLE ? Math.sin(time * 1.4) * 0.02 : 0);
        hero.stage.position.y = -1.0 + Math.sin(time * 0.9) * 0.06;
        hero.block.scale.y = 1 - state.squash * 0.1;

        shockRing.material.opacity = (1 - state.ring) * (state.ring > 0 ? 0.85 : 0);
        shockRing.scale.setScalar(0.6 + state.ring * 3.2);

        flash.position.set(hero.stage.position.x + hero.strikePoint.x, hero.stage.position.y + hero.strikePoint.y + 0.6, 1.5);
        flash.intensity = state.flash * 90;

        if (state.sparkLife > 0) {
          const pos = sparks.points.geometry.attributes.position;
          for (let i = 0; i < SPARK_COUNT; i += 1) {
            sparkVel[i * 3 + 1] -= 7 * dt;
            pos.setXYZ(
              i,
              pos.getX(i) + sparkVel[i * 3] * dt,
              pos.getY(i) + sparkVel[i * 3 + 1] * dt,
              pos.getZ(i) + sparkVel[i * 3 + 2] * dt,
            );
          }
          pos.needsUpdate = true;
          state.sparkLife = Math.max(0, state.sparkLife - dt * 1.3);
          sparks.points.material.opacity = state.sparkLife;
        }

        camera.position.x = (Math.random() - 0.5) * state.shake * 0.12;
        camera.position.y = 0.6 + (Math.random() - 0.5) * state.shake * 0.12;
      } else {
        hero.medal.rotation.y = time * 0.6;
        hero.medal.rotation.x = Math.sin(time * 0.5) * 0.12 + pointer.y * 0.25;
        hero.stage.position.y = Math.sin(time * 0.9) * 0.15;
      }

      placeFloaters(coins.mesh, coins.seeds, time);
      gems.meshes.forEach((mesh, i) => placeFloaters(mesh, gems.seeds[i], time + 10));
      dust.rotation.y = time * 0.015;
      dust.rotation.x = time * 0.006;
    };

    const timer = new THREE.Timer(); // THREE.Clock is deprecated as of r18x
    const renderFrame = () => {
      timer.update();
      update(Math.min(timer.getDelta(), 0.05));
      renderer.render(scene, camera);
    };

    /* ---- run only while visible ---- */
    let onScreen = true;
    const sync = () => {
      const run = onScreen && !document.hidden && !reduced;
      renderer.setAnimationLoop(run ? renderFrame : null);
      if (run) {
        timer.update(); // discard the paused interval
        timer.reset();
        timeline?.play();
      } else {
        timeline?.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    observer.observe(mount);
    document.addEventListener('visibilitychange', sync);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);
    resize();
    renderFrame();
    sync();

    return () => {
      renderer.setAnimationLoop(null);
      timer.dispose();
      timeline?.kill();
      gsap.killTweensOf(state);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', onPointer);

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
      Object.values(materials).forEach((mat) => mat.dispose());
      dust.material.dispose();
      shockRing?.material.dispose();
      sparks?.points.material.dispose();
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [variant]);

  if (failed) return null;
  return <div ref={mountRef} className={`w-full h-full ${className}`} />;
};

export default HeroScene;
