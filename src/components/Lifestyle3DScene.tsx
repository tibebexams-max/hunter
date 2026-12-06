import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface WorkerAgent {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  speed: number;
  direction: 1 | -1;
  phase: number;
}

interface CarAgent {
  group: THREE.Group;
  speed: number;
  direction: 1 | -1;
}

interface Lifestyle3DSceneProps {
  cameraView?: 'overview' | 'overShoulder';
}

function buildHuman(opts: {
  suitColor: string;
  skinColor: string;
  hairColor: string;
  tieColor: string;
  seated?: boolean;
  withBriefcase?: boolean;
}) {
  const group = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: opts.suitColor, roughness: 0.55 });
  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 });
  const tieMat = new THREE.MeshStandardMaterial({ color: opts.tieColor, roughness: 0.4 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#09090b', roughness: 0.1 });

  // Torso (tapered chest + waist)
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.125, 0.34, 14), suitMat);
  chest.scale.set(0.78, 1, 1.15);
  chest.position.y = 0.96;
  chest.castShadow = true;
  group.add(chest);

  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.13, 0.16, 12), suitMat);
  hips.scale.set(0.78, 1, 1.1);
  hips.position.y = 0.72;
  hips.castShadow = true;
  group.add(hips);

  // Shirt V-neck & Tie
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.11), shirtMat);
  shirt.position.set(0.11, 1.02, 0);
  group.add(shirt);

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.035), tieMat);
  tie.position.set(0.135, 0.98, 0);
  group.add(tie);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.09, 10), skinMat);
  neck.position.y = 1.16;
  group.add(neck);

  // Head + Facial Features (Eyes, Nose, Ears, Hair)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.29;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 18), skinMat);
  head.scale.set(0.95, 1.08, 0.92);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.set(-0.01, 0.02, 0);
  headGroup.add(hair);

  // Eyes (facing +X)
  for (const zEye of [-0.042, 0.042]) {
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeWhiteMat);
    eyeW.position.set(0.098, 0.015, zEye);
    headGroup.add(eyeW);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), pupilMat);
    pupil.position.set(0.11, 0.015, zEye);
    headGroup.add(pupil);
  }

  // Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.04, 6), skinMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(0.115, -0.01, 0);
  headGroup.add(nose);

  // Ears
  for (const zEar of [-0.105, 0.105]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
    ear.position.set(0, -0.005, zEar);
    headGroup.add(ear);
  }

  group.add(headGroup);

  // Legs
  const makeLeg = (zOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.66, zOffset);

    if (opts.seated) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.28, 6, 10), suitMat);
      thigh.rotation.z = Math.PI / 2;
      thigh.position.set(0.18, -0.02, 0);
      pivot.add(thigh);

      const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 10), suitMat);
      calf.position.set(0.34, -0.2, 0);
      pivot.add(calf);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.08), shoeMat);
      shoe.position.set(0.38, -0.38, 0);
      pivot.add(shoe);
    } else {
      const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.44, 6, 10), suitMat);
      legMesh.position.y = -0.28;
      legMesh.castShadow = true;
      pivot.add(legMesh);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.08), shoeMat);
      shoe.position.set(0.03, -0.56, 0);
      pivot.add(shoe);
    }
    return pivot;
  };

  const leftLeg = makeLeg(-0.07);
  const rightLeg = makeLeg(0.07);
  group.add(leftLeg, rightLeg);

  // Arms + Hands
  const makeArm = (zOffset: number, withBriefcase: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.07, zOffset);

    const armMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.34, 6, 10), suitMat);
    armMesh.position.y = -0.2;
    armMesh.castShadow = true;
    pivot.add(armMesh);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
    hand.position.y = -0.41;
    pivot.add(hand);

    if (withBriefcase) {
      const briefcase = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.15, 0.06),
        new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.35 })
      );
      briefcase.position.set(0, -0.5, 0.02);
      briefcase.castShadow = true;
      pivot.add(briefcase);
    }
    return pivot;
  };

  const leftArm = makeArm(-0.19, false);
  const rightArm = makeArm(0.19, Boolean(opts.withBriefcase));
  if (opts.seated) {
    leftArm.rotation.z = 0.65;
    rightArm.rotation.z = 0.65;
  }
  group.add(leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export function Lifestyle3DScene({ cameraView = 'overview' }: Lifestyle3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<'overview' | 'overShoulder'>(cameraView);

  useEffect(() => {
    viewRef.current = cameraView;
  }, [cameraView]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#DCE7F3');
    scene.fog = new THREE.Fog('#DCE7F3', 8, 22);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    const overviewPos = new THREE.Vector3(0.2, 1.85, 5.2);
    const overviewLook = new THREE.Vector3(0, 0.85, 0);
    const shoulderPos = new THREE.Vector3(-1.35, 1.42, 1.95);
    const shoulderLook = new THREE.Vector3(0.18, 0.78, 1.45);
    const currentLook = overviewLook.clone();

    camera.position.copy(overviewPos);
    camera.lookAt(currentLook);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#94a3b8', 1.1);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff7ed', 1.6);
    sunLight.position.set(5, 9, 5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    // Sidewalk + Asphalt Road
    const sidewalk = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 8),
      new THREE.MeshStandardMaterial({ color: '#E2DFD7', roughness: 0.9 })
    );
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.z = 0.2;
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 6),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -0.02, -5.5);
    road.receiveShadow = true;
    scene.add(road);

    // City Buildings Behind Road
    const bColors = ['#cbd5e1', '#94a3b8', '#e2e8f0', '#64748b'];
    for (let i = 0; i < 6; i++) {
      const h = 3.6 + (i % 3) * 1.4;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, h, 2.2),
        new THREE.MeshStandardMaterial({ color: bColors[i % bColors.length], roughness: 0.75 })
      );
      b.position.set(-7.5 + i * 3.1, h / 2, -10.2);
      scene.add(b);
    }

    // --- FOREGROUND: 1 SEATED CAFE TRADER ---
    const cafeGroup = new THREE.Group();
    cafeGroup.position.set(-0.3, 0, 1.55);

    const chairMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.85 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.54), cushionMat);
    seat.position.set(-0.46, 0.43, 0);
    seat.castShadow = true;
    cafeGroup.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.54, 0.54), cushionMat);
    backrest.position.set(-0.71, 0.7, 0);
    backrest.castShadow = true;
    cafeGroup.add(backrest);

    const trader = buildHuman({
      suitColor: '#111318',
      skinColor: '#d99b66',
      hairColor: '#0f172a',
      tieColor: '#f59e0b',
      seated: true,
    });
    trader.group.position.set(-0.46, -0.2, 0);
    cafeGroup.add(trader.group);

    // Marble Cafe Table
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.045, 24),
      new THREE.MeshStandardMaterial({ color: '#fafaf9', roughness: 0.25 })
    );
    tableTop.position.set(0.2, 0.69, 0);
    tableTop.castShadow = true;
    cafeGroup.add(tableTop);

    const tablePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.68, 12), chairMat);
    tablePedestal.position.set(0.2, 0.34, 0);
    cafeGroup.add(tablePedestal);

    // Laptop with Live Chart CanvasTexture
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.018, 0.22),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.6, roughness: 0.3 })
    );
    laptopBase.position.set(0.14, 0.72, -0.04);
    cafeGroup.add(laptopBase);

    const pcCanvas = document.createElement('canvas');
    pcCanvas.width = 256;
    pcCanvas.height = 160;
    const pcCtx = pcCanvas.getContext('2d');
    const pcTex = new THREE.CanvasTexture(pcCanvas);

    const laptopScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.2, 0.22),
      new THREE.MeshStandardMaterial({
        map: pcTex,
        emissiveMap: pcTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
      })
    );
    laptopScreen.position.set(0.26, 0.82, -0.04);
    laptopScreen.rotation.z = -0.22;
    cafeGroup.add(laptopScreen);

    // 3D Smartphone in Trader's Right Hand (not on table)
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.17, 0.014),
      new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.3 })
    );
    phoneBody.position.set(0.08, -0.43, 0.02);
    phoneBody.rotation.set(0, Math.PI / 2, -0.35);
    trader.rightArm.add(phoneBody);

    const phoneCanvas = document.createElement('canvas');
    phoneCanvas.width = 180;
    phoneCanvas.height = 320;
    const phoneCtx = phoneCanvas.getContext('2d');
    const phoneTex = new THREE.CanvasTexture(phoneCanvas);

    const phoneScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.082, 0.152),
      new THREE.MeshStandardMaterial({
        map: phoneTex,
        emissiveMap: phoneTex,
        emissive: '#ffffff',
        emissiveIntensity: 0.92,
      })
    );
    phoneScreen.position.set(0, 0, -0.008);
    phoneScreen.rotation.y = Math.PI;
    phoneBody.add(phoneScreen);

    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.036, 0.085, 14),
      new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.3 })
    );
    cup.position.set(0.32, 0.75, 0.14);
    cafeGroup.add(cup);

    scene.add(cafeGroup);

    // --- BACKGROUND: 14 SUIT WORKERS WALKING IN BOTH DIRECTIONS ---
    const suitColors = ['#111318', '#1e3a5f', '#27272a', '#312e81', '#1f2937'];
    const skinColors = ['#d99b66', '#8d5524', '#f1c27d', '#c68642'];
    const hairColors = ['#0f172a', '#451a03', '#1e293b'];
    const workers: WorkerAgent[] = [];

    for (let i = 0; i < 14; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const zPos = -0.55 - (i % 4) * 0.65;
      const xStart = -6 + (i / 14) * 12;

      const w = buildHuman({
        suitColor: suitColors[i % suitColors.length],
        skinColor: skinColors[i % skinColors.length],
        hairColor: hairColors[i % hairColors.length],
        tieColor: i % 2 === 0 ? '#f59e0b' : '#10b981',
        withBriefcase: true,
      });

      w.group.position.set(xStart, 0, zPos);
      w.group.rotation.y = dir === 1 ? 0 : Math.PI;
      scene.add(w.group);

      workers.push({
        group: w.group,
        leftLeg: w.leftLeg,
        rightLeg: w.rightLeg,
        leftArm: w.leftArm,
        rightArm: w.rightArm,
        speed: 0.011 + (i % 4) * 0.004,
        direction: dir,
        phase: i * 1.1,
      });
    }

    // --- PASSING 3D CARS ON THE ROAD ---
    const carColors = ['#ef4444', '#0f172a', '#f8fafc', '#3b82f6'];
    const cars: CarAgent[] = [];
    for (let i = 0; i < 4; i++) {
      const cGroup = new THREE.Group();
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.42, 0.72),
        new THREE.MeshStandardMaterial({ color: carColors[i], roughness: 0.25, metalness: 0.5 })
      );
      body.position.y = 0.28;
      body.castShadow = true;
      cGroup.add(body);

      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.32, 0.62),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.15, metalness: 0.7 })
      );
      cabin.position.set(-0.08, 0.6, 0);
      cGroup.add(cabin);

      cGroup.position.set(-8 + i * 5, 0, dir === 1 ? -4.5 : -6.2);
      cGroup.rotation.y = dir === 1 ? 0 : Math.PI;
      scene.add(cGroup);
      cars.push({ group: cGroup, speed: 0.045 + (i % 2) * 0.02, direction: dir });
    }

    let animId = 0;
    const clock = new THREE.Clock();
    let simBalance = 100.0;
    let lastSimTick = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const targetPos = viewRef.current === 'overShoulder' ? shoulderPos : overviewPos;
      const targetLook = viewRef.current === 'overShoulder' ? shoulderLook : overviewLook;
      camera.position.lerp(targetPos, 0.06);
      currentLook.lerp(targetLook, 0.06);
      camera.lookAt(currentLook);

      if (t - lastSimTick > 0.25) {
        lastSimTick = t;
        simBalance = Number((simBalance + 0.35 + Math.random() * 0.45).toFixed(2));

        if (pcCtx) {
          // TradingView 5m XAUUSD Candlestick Chart
          pcCtx.fillStyle = '#131722';
          pcCtx.fillRect(0, 0, 256, 160);
          pcCtx.strokeStyle = 'rgba(255,255,255,0.06)';
          pcCtx.lineWidth = 1;
          for (let gy = 32; gy < 160; gy += 32) {
            pcCtx.beginPath();
            pcCtx.moveTo(0, gy);
            pcCtx.lineTo(256, gy);
            pcCtx.stroke();
          }
          for (let i = 0; i < 16; i++) {
            const x = 14 + i * 15;
            const wave = Math.sin(i * 0.6 + t * 1.4) * 26;
            const openY = 92 - i * 2.2 - wave;
            const closeY = openY - (i % 3 === 0 ? -14 : 16);
            const isUp = closeY < openY;
            pcCtx.strokeStyle = isUp ? '#089981' : '#F23645';
            pcCtx.fillStyle = isUp ? '#089981' : '#F23645';
            pcCtx.beginPath();
            pcCtx.moveTo(x, Math.min(openY, closeY) - 7);
            pcCtx.lineTo(x, Math.max(openY, closeY) + 7);
            pcCtx.stroke();
            pcCtx.fillRect(x - 4, Math.min(openY, closeY), 8, Math.max(4, Math.abs(closeY - openY)));
          }
          pcCtx.fillStyle = '#d1d4dc';
          pcCtx.font = 'bold 11px monospace';
          pcCtx.fillText('XAUUSD · 5m · TradingView', 10, 18);
          pcTex.needsUpdate = true;
        }

        if (phoneCtx) {
          // MT5 Mobile Screen: Balance, Equity, Margin, Open/Closing Trade
          const floating = Number((Math.sin(t * 2) * 0.8 + 1.1).toFixed(2));
          const equityVal = Number((simBalance + floating).toFixed(2));
          phoneCtx.fillStyle = '#111318';
          phoneCtx.fillRect(0, 0, 180, 320);
          phoneCtx.fillStyle = '#38bdf8';
          phoneCtx.font = 'bold 13px monospace';
          phoneCtx.fillText('MT5 · HUNTER', 14, 28);

          phoneCtx.fillStyle = '#94a3b8';
          phoneCtx.font = '12px monospace';
          phoneCtx.fillText(`Balance: $${simBalance.toFixed(2)}`, 14, 64);
          phoneCtx.fillStyle = '#10b981';
          phoneCtx.font = 'bold 13px monospace';
          phoneCtx.fillText(`Equity:  $${equityVal.toFixed(2)}`, 14, 88);
          phoneCtx.fillStyle = '#94a3b8';
          phoneCtx.font = '12px monospace';
          phoneCtx.fillText('Margin:  $12.40', 14, 112);

          phoneCtx.fillStyle = '#1e293b';
          phoneCtx.fillRect(10, 134, 160, 74);
          phoneCtx.fillStyle = '#f8fafc';
          phoneCtx.font = 'bold 12px monospace';
          phoneCtx.fillText('XAUUSD  BUY 0.10', 18, 158);
          phoneCtx.fillStyle = '#10b981';
          phoneCtx.font = 'bold 16px monospace';
          phoneCtx.fillText(Math.floor(t) % 2 === 0 ? `+$${floating.toFixed(2)}` : 'CLOSED +$1.65', 18, 190);
          phoneTex.needsUpdate = true;
        }
      }

      for (const w of workers) {
        w.group.position.x += w.speed * w.direction;
        if (w.direction === 1 && w.group.position.x > 6.5) w.group.position.x = -6.5;
        if (w.direction === -1 && w.group.position.x < -6.5) w.group.position.x = 6.5;

        const swing = Math.sin(t * 6.2 + w.phase) * 0.46;
        w.leftLeg.rotation.z = swing;
        w.rightLeg.rotation.z = -swing;
        w.leftArm.rotation.z = -swing * 0.65;
        w.rightArm.rotation.z = swing * 0.65;
        w.group.position.y = Math.abs(Math.sin(t * 6.2 + w.phase)) * 0.02;
      }

      for (const c of cars) {
        c.group.position.x += c.speed * c.direction;
        if (c.direction === 1 && c.group.position.x > 10) c.group.position.x = -10;
        if (c.direction === -1 && c.group.position.x < -10) c.group.position.x = 10;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-72 rounded-3xl overflow-hidden border border-slate-900/10 shadow-md bg-[#DCE7F3]"
    />
  );
}
