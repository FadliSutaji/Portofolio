import { createProfileModels } from './profile-models.js';
import ProfileSlides, { aboutHref } from './ProfileSlides.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as T from 'three';
import { loadBuilding } from './load-building.js';
import './style.css';

const WORKS = [
  {
    id: 'weldguard',
    previewAlt: 'Diagram blok sistem WeldGuard dari dokumentasi proyek',
    name: 'WeldGuard',
    category: 'INDUSTRIAL IOT · COMPUTER VISION',
    desc: 'Deteksi APD (helm & sarung tangan) real-time dengan kamera dan kendali relay otomatis melalui ESP32.',
    cta: 'Lihat repositori',
    url: 'https://github.com/FadliSutaji/WeldGuard',
    sim: ['APD tidak lengkap', 'APD lengkap', 'Relay nonaktif', 'Relay aktif']
  },
  {
    id: 'infra',
    previewAlt: 'Topologi failover dua ISP dari dokumentasi Lab 03',
    name: 'IT Infrastructure Lab',
    category: 'NETWORKING · MIKROTIK FAILOVER',
    desc: 'Pengujian failover MikroTik otomatis dengan dua jalur ISP dan pemantauan latensi rute.',
    cta: 'Baca dokumentasi',
    url: 'https://github.com/FadliSutaji/it-infra-lab',
    sim: ['ISP utama tersedia', 'Putuskan ISP utama', 'Trafik melalui ISP utama', 'Trafik beralih ke ISP cadangan']
  },
  {
    id: 'netpulse',
    previewAlt: 'Ringkasan status server pada dashboard demo NetPulse',
    name: 'NetPulse',
    category: 'CLOUD INFRASTRUCTURE · BACKEND',
    desc: 'Sebagai Project Lead & Core Backend, membangun sistem pemantauan metrik dan heartbeat server di VPS.',
    cta: 'Lihat repositori',
    url: 'https://github.com/FadliSutaji/NetPulse',
    sim: ['Heartbeat diterima', 'Hentikan heartbeat', 'Server terpantau', 'Heartbeat tidak diterima']
  }
];

const CHAPTERS = [
  { num: '01 — 03', label: '01 — SPACE', copy: 'Ide dimulai dari ruang kerja: meja kerja, router, dan perangkat keras yang terhubung.' },
  { num: '02 — 03', label: '02 — IDEA', copy: 'Setiap komponen dipecah dan diuji—dari pembacaan sensor hingga perpindahan rute jaringan.' },
  { num: '03 — 03', label: '03 — BUSINESS', copy: 'Sistem yang teruji dirangkai kembali menjadi infrastruktur yang andal dan siap produksi.' }
];

const clamp = (n) => Math.min(1, Math.max(0, n));
const easeScroll = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function useScrollPosition() {
  const sample = useRef({ time: -1, position: window.scrollY });
  return useRef((time, immediate) => {
    const state = sample.current;
    if (time !== state.time) {
      const target = window.scrollY;
      const distance = target - state.position;
      const elapsed = Math.min(48, Math.max(0, time - state.time));
      const step = distance * (1 - Math.exp(-elapsed / 720));
      const maxStep = window.innerHeight * 1.45 * elapsed / 1000;
      state.position = immediate || Math.abs(distance) < .3
        ? target
        : state.position + Math.max(-maxStep, Math.min(maxStep, step));
      state.time = time;
    }
    return state.position;
  }).current;
}


function BrandLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="8" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="13" cy="18" r="4" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="24" cy="18" r="2.2" fill="#2563eb" />
    </svg>
  );
}

function EyeTrackingMark() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const boxRef = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      if (!boxRef.current) return;
      const rect = boxRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
      setOffset({ x: dx * 7, y: dy * 7 });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div ref={boxRef} className="eye-box">
      <svg width="160" height="88" viewBox="0 0 160 88" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="70" height="84" rx="35" stroke="currentColor" strokeWidth="2" />
        <rect x="88" y="2" width="70" height="84" rx="35" stroke="currentColor" strokeWidth="2" />
        <circle cx={37 + offset.x} cy={44 + offset.y} r="13" fill="currentColor" />
        <circle cx={123 + offset.x} cy={44 + offset.y} r="13" fill="#2563eb" />
      </svg>
      <div className="eye-caption">
        DIFFERENT PERSPECTIVES.<br />NEW POSSIBILITIES.
      </div>
    </div>
  );
}

function LabCanvas({ scrollPosition, relay, night, onReady }) {
  const mountRef = useRef(null);
  const ledRef = useRef(null);
  const nightRef = useRef(night);
  nightRef.current = night;

  useEffect(() => {
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onReady();
      return;
    }

    const host = mountRef.current;
    const scene = new T.Scene();
    const profileModels = createProfileModels();
    for (const model of profileModels) model.visible = false;
    scene.add(...profileModels);
    const camera = new T.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 180);
    host.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));

    const hemi = new T.HemisphereLight(0xffffff, 0xcbd5e1, 2.2);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xfff1d6, 2.8);
    sun.position.set(-6, 12, 8);
    scene.add(sun);

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.025;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let assembledAt = 0;
    const parts = [];
    let root = null;
    let dead = false;
    let raf = 0;

    loadBuilding(
      (g) => {
        if (dead) return;
        root = g.scene;
        host.classList.add("has-building");
        scene.add(root);
        assembledAt = performance.now();
        root.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = true;
          const n = parts.length;
          const angle = n * 2.39996;
          const isShell = o.name.startsWith('Room_');
          parts.push({
            o,
            isShell,
            base: o.position.clone(),
            size: o.scale.clone(),
            rot: o.rotation.clone(),
            shift: new T.Vector3(Math.cos(angle) * (isShell ? 2.5 : 7 + (n % 5)), isShell ? -1 : 1.5 + (n % 4), Math.sin(angle) * (isShell ? 2.5 : 7))
          });
          if (o.material?.name === 'Relay LED') ledRef.current = o.material;
        });
        onReady();
      },
      () => onReady()
    );

    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const pointer = new T.Vector2();
    const lightOffset = new T.Vector2();
    const followLight = event => {
      pointer.set(2 * event.clientX / innerWidth - 1, 1 - 2 * event.clientY / innerHeight);
    };
    window.addEventListener('pointermove', followLight, { passive: true });
    const profile = document.querySelector('#profil');
    const profileVisual = profile.querySelector('.profile-visual');
    const modelPosition = new T.Vector3();
    const footer = document.querySelector('#contact');
    const title = document.querySelector('.motion-contact');
    const orbitPoint = new T.Vector3();
    const draw = (time) => {
      const h = window.innerHeight || 900;
      const scroll = scrollPosition(time, reduced.matches);
      const lag = window.scrollY - scroll;
      const y = scroll / h;
      const motionEl = document.querySelector('#motion');
      const motionTop = motionEl ? (motionEl.getBoundingClientRect().top + lag) / h : 99;
      host.style.setProperty('--stage-top', motionEl.getBoundingClientRect().top + 'px');
      const enter = clamp(1 - motionTop);
      const inMotion = motionTop < 0.6;
      const progress = clamp(-motionTop / Math.max(0.1, motionEl.offsetHeight / h - 1));
      const approachTop = (document.querySelector('#approach').getBoundingClientRect().top + lag) / h;
      const profileRect = profile.getBoundingClientRect();
      const profileTop = (profileRect.top + lag) / h;
      const profileBlend = easeScroll(1 - profileTop) * easeScroll((profileRect.bottom + lag) / h);
      const profileProgress = clamp(-profileTop / Math.max(1, (profile.offsetHeight - profile.firstElementChild.offsetHeight) / h));
      const profileExit = easeScroll((.98 - (profileRect.bottom + lag) / h) / .76);
      const certificationBreak = reduced.matches ? Number(profileExit >= .55)
        : easeScroll((profileProgress - .87 + profileExit * .46) / .46);
      const regroup = easeScroll(profileExit / .75) * (1 - easeScroll((profileExit - .75) / .25));
      const fall = clamp((0.9 - approachTop) / 1.5) * (1 - enter) * (1 - profileBlend) * (1 - regroup);
      const finale = easeScroll((progress - 0.65) / 0.32);
      const opening = clamp((y - 0.15) / 1.4);
      let spread = opening * (1-enter) + enter * (1.15 * easeScroll((progress - 0.25) / 0.24) + finale * 0.55);
      spread += (.63 + .38 * profileProgress - spread) * profileBlend;
      spread *= 1 - regroup;
      const release = easeScroll((1 - (footer.getBoundingClientRect().top + lag) / h) / .9);
      title.style.setProperty('--release', reduced.matches ? 0 : release);
      renderer.domElement.style.opacity = String(Math.max(1 - easeScroll((progress - .80) / .17), .85 * release));
      const orbit = reduced.matches ? 0 : time * 0.00023;
      const intro = reduced.matches ? 1 : clamp((time - assembledAt) / 1550);
      if (reduced.matches) spread = 0;
      for (const { o, base, rot, shift } of parts) {
        const settle = Math.pow(1 - clamp(intro * 1.4 - clamp(base.y / 5) * 0.4), 3);
        o.position.copy(base).addScaledVector(shift, spread);
        o.position.y += settle * 6 - (reduced.matches ? 0 : fall * fall * (4 + Math.abs(shift.y)));
        if (!reduced.matches) {
          o.position.y += spread * .55 * Math.sin(orbit * 2 + shift.x);
          o.position.x += spread * .45 * Math.cos(orbit + shift.z);
        }
        o.rotation.set(rot.x + spread * shift.z * 0.06, rot.y + spread * shift.x * 0.08, rot.z + spread * Math.sin(orbit + shift.z) * .25);
      }

      const darkMix = nightRef.current ? 1 : enter;
      const daylight = reduced.matches ? 0 : clamp(y);
      hemi.intensity = 2.2 + (1.1 - 2.2) * darkMix;
      sun.color.setHex(0xfff1d6).lerp(new T.Color(0x93c5fd), darkMix);
      sun.intensity = (2.15 + daylight * 1.25) * (1 - darkMix) + 1.9 * darkMix;

      lightOffset.lerp(pointer, 0.12);
      const follow = reduced.matches ? 0 : 1 - clamp(y);
      sun.position.set(-3 + clamp(y)*7 + lightOffset.x*10*follow, 9 + lightOffset.y*3*follow, 4 + lightOffset.y*9*follow);
      const mobile = camera.aspect < 1;
      const dist = mobile ? Math.max(20 + 4*enter, (11 + 3*enter) / camera.aspect) : 13 + 4*enter;
      camera.position.set(8 + spread * 3, 9.5 + spread * 1.2, dist);
      camera.lookAt(0, 1.2 + .3*enter, 0);
      camera.updateMatrixWorld();
      const screenUp = orbitPoint.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(screenUp, profileBlend * (mobile ? -3.7 : -.7));
      const screenRight = orbitPoint.set(1, 0, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(screenRight, profileBlend * (mobile ? 0 : 5.5));

      camera.updateMatrixWorld();
      const visual = profileVisual.getBoundingClientRect();
      const campusBuild = reduced.matches ? 1 : easeScroll((profileProgress + Math.min(0, -profileTop) * .23 + .13) / .34);
      const activeModel = Math.min(2, Math.floor(profileProgress * 3));
      modelPosition.set((visual.left + visual.width / 2) * 2 / innerWidth - 1,
        1 - (visual.top + visual.height * .20) * 2 / h, .986).unproject(camera);
      if (root) {
        const enter = clamp((0.9 - motionTop) / 0.9);
        const handoff = easeScroll((1 - profileTop) * 1.6) * (1 - profileExit);
        root.visible = handoff < .995;
        root.scale.setScalar((1 - 0.32 * enter - .18 * profileBlend) * (1 - .94 * handoff));
        root.position.copy(modelPosition).multiplyScalar(handoff * .65);
        root.rotation.y = reduced.matches ? .35 * enter : .24 * Math.sin(orbit) + y * .36 + finale * Math.PI * 1.65 + profileBlend * (profileProgress * 4.5 + Math.sin(orbit * 1.8) * .5);
      }
      if (root) {
        camera.updateMatrixWorld();
        root.updateMatrixWorld(true);
        const titleRect = title.getBoundingClientRect();
        const titleY = 1 - (titleRect.top + titleRect.height / 2) * 2 / h;
        for (const [index, part] of parts.entries()) {
          const {o, size} = part;
          o.scale.copy(size);
          if (!release) continue;
          const angle = index * 2.39996 + orbit * .48;
          const radius = .70 + (index % 7) * .065;
          const startX = (index % 11 - 5) * .075;
          const endX = Math.cos(angle) * radius * 1.12;
          const endY = Math.sin(angle) * radius * 1.14;
          const mix = reduced.matches ? 1 : release;
          orbitPoint.set(startX + (endX-startX)*mix, titleY + (endY-titleY)*mix, .992);
          orbitPoint.unproject(camera);
          o.position.copy(o.parent.worldToLocal(orbitPoint));
          o.scale.multiplyScalar((part.isShell ? .075 : .48) * (.25 + .75 * mix));
          o.rotation.z += orbit + index * .7;
        }
      }
      if (ledRef.current) {
        ledRef.current.emissive.setHex(relay.current ? 0x38ed84 : 0x000000);
      }

      profileModels.forEach((model, index) => {
        const chapterProgress = profileProgress * 3 - index;
        const weight = index !== activeModel ? 0 : reduced.matches ? 1
          : (index === 0 ? 1 : easeScroll(chapterProgress / .16)) * (index === 2 ? 1 : easeScroll((1 - chapterProgress) / .16));
        const dissolve = index === 2 ? 1 - easeScroll((certificationBreak - .32) / .68) : 1;
        model.visible = profileBlend > .01 && weight * dissolve > .01;
        model.position.copy(modelPosition);
        const size = Math.min(index === 0 ? .83 : 1.02, visual.height / 420, visual.width / 420);
        model.scale.setScalar(size * weight * profileBlend * dissolve);
        if (index === 0 && model.visible) {
          model.children.forEach((part, partIndex) => {
            const settled = easeScroll((campusBuild - (partIndex % 9) * .045) / .64);
            part.position.copy(part.userData.home).addScaledVector(part.userData.drift, 1 - settled);
            part.rotation.z = (1 - settled) * Math.sin(partIndex) * .65;
            part.scale.copy(part.userData.homeScale).multiplyScalar(.35 + settled * .65);
          });
        }
        if (index === 2 && model.visible) {
          model.children.forEach((part, partIndex) => {
            const burst = easeScroll((certificationBreak - (partIndex % 4) * .06) / .8);
            part.position.copy(part.userData.home).addScaledVector(part.userData.drift, burst);
            part.rotation.z = part.userData.angle + burst * Math.sin(partIndex * 2.4) * 1.8;
          });
        }
        model.rotation.y = .22 + (reduced.matches ? 0 : Math.sin(orbit * 2 + index) * .28 + profileProgress * .8);
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', followLight);
      window.removeEventListener('resize', resize);
      const materials = new Set();
      for (const model of profileModels) model.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        materials.add(object.material);
      });
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <>
      <div ref={mountRef} className="lab-canvas" aria-hidden="true" />
      <div className="sunbeam" aria-hidden="true" />
    </>
  );
}

function ProjectDialog({ project, dialogRef, relay, simOn, setSimOn }) {
  return (
    <dialog ref={dialogRef} className="project-dialog" aria-labelledby="project-title">
      <div className="detail-top">
        <span className="micro">{project.category}</span>
        <form method="dialog">
          <button className="detail-close" aria-label="Tutup proyek" autoFocus>Tutup ×</button>
        </form>
      </div>
      <img className="detail-preview" src={`assets/project-${project.id}.webp`} alt={project.previewAlt} />
      <h2 id="project-title" style={{ margin: '0 0 8px', fontSize: '2rem', letterSpacing: '-0.03em' }}>{project.name}</h2>
      <p style={{ margin: '0 0 14px', color: 'var(--muted)' }}>{project.desc}</p>
      <div className="experiment">
        <strong style={{ fontSize: '0.78rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Simulasi Interaktif</strong>
        <output aria-live="polite">{simOn ? project.sim[3] : project.sim[2]}</output>
        <button
          aria-pressed={simOn}
          onClick={() => {
            relay.current = project.id === 'weldguard' && !simOn;
            setSimOn(!simOn);
          }}
        >
          {simOn ? project.sim[0] : project.sim[1]}
        </button>
      </div>
      <a href={project.url} target="_blank" rel="noreferrer" style={{ fontWeight: 600, color: 'var(--accent)' }}>
        {project.cta} ↗
      </a>
    </dialog>
  );
}

function App() {
  const [night, setNight] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [loadPct, setLoadPct] = useState(12);
  const [ready, setReady] = useState(false);
  const scrollPosition = useScrollPosition();
  const [motionProg, setMotionProg] = useState(0);
  const [heroProg, setHeroProg] = useState(0);
  const [selected, setSelected] = useState(0);
  const [simOn, setSimOn] = useState(false);

  const relay = useRef(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setLoadPct((p) => (p >= 96 ? 96 : p + 14));
    }, 90);
    return () => clearInterval(timer);
  }, []);

  const handleReady = () => {
    setLoadPct(100);
    setTimeout(() => setReady(true), 320);
  };

  useEffect(() => {
    let animationFrame;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const onScroll = time => {
      const scroll = scrollPosition(time, reduced.matches);
      const lag = window.scrollY - scroll;
      const h = window.innerHeight || 900;
      setHeroProg(easeScroll(scroll / (h * 1.12)));
      const motionEl = document.querySelector('#motion');
      if (motionEl) {
        const rect = motionEl.getBoundingClientRect();
        const total = motionEl.offsetHeight - h;
        const prog = total > 0 ? clamp(-(rect.top + lag) / total) : 0;
        setMotionProg(prog);
        setOverDark(rect.top < 70);
      }
      animationFrame = requestAnimationFrame(onScroll);
    };
    animationFrame = requestAnimationFrame(onScroll);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const chapterIdx = motionProg < 0.34 ? 0 : motionProg < 0.68 ? 1 : 2;
  const chapter = CHAPTERS[chapterIdx];

  const openProject = (idx) => {
    relay.current = false;
    setSimOn(false);
    setSelected(idx);
    dialogRef.current?.showModal();
  };

  return (
    <div className={`site ${night ? 'night' : ''} ${overDark ? 'in-dark-section' : ''}`}>
      {/* Preloader */}
      <div className={`preloader ${ready ? 'done' : ''}`} aria-hidden={ready}>
        <div className="preloader-grid" />
        <div className="preloader-top">
          <span><span className="preloader-dot" />PAGE PRELOADER</span>
          <span>FADLI</span>
        </div>
        <div className="preloader-radar">
          <span>{loadPct}%</span>
        </div>
        <div className="preloader-bottom">
          <span>SEQ 001 — EST.2026</span>
          <span>LOADING {String(loadPct).padStart(3, '0')}%</span>
        </div>
      </div>

      {/* Fixed 3D Canvas */}
      <LabCanvas scrollPosition={scrollPosition} relay={relay} night={night} onReady={handleReady} />

      {/* Header */}
      <header className={`ri-header ${overDark || night ? 'over-dark' : ''}`}>
        <a href="#home" className="brand-link">
          <BrandLogo />
          <span>Fadli</span>
        </a>
        <div className="header-actions">
          <button
            className="theme-btn"
            aria-label={night ? 'Mode terang' : 'Mode malam'}
            aria-pressed={night}
            onClick={() => setNight(!night)}
          >
            ◐
          </button>
          <a href="#contact" className="connect-link">CONNECT ↗</a>
          <button
            className="menu-btn"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <span>MENU</span>
            <span className="menu-bars"><span /><span /></span>
          </button>
        </div>
      </header>

      {/* Floating Menu Dialog */}
      {menuOpen && (
        <div className="menu-backdrop" role="dialog" aria-modal="true" onClick={() => setMenuOpen(false)}>
          <div className="menu-card" onClick={(e) => e.stopPropagation()}>
            <div className="menu-card-top">
              <span>FADLI / INDEX</span>
              <button className="menu-close" onClick={() => setMenuOpen(false)}>CLOSE ✕</button>
            </div>
            <nav className="menu-list">
              <a href="#home" className="menu-item" onClick={() => setMenuOpen(false)}>
                <span><span className="menu-num">01</span>Intro</span><span>↗</span>
              </a>
              <a href={aboutHref} className="menu-item" onClick={() => setMenuOpen(false)}>
                <span><span className="menu-num">02</span>Approach</span><span>↗</span>
              </a>
              <a href="#works" className="menu-item" onClick={() => setMenuOpen(false)}>
                <span><span className="menu-num">03</span>Projects</span><span>↗</span>
              </a>
              <a href="#contact" className="menu-item" onClick={() => setMenuOpen(false)}>
                <span><span className="menu-num">04</span>Contact</span><span>↗</span>
              </a>
            </nav>
            <div className="menu-meta">
              <span>IOT &amp; NETWORK ENGINEERING</span>
              <a href="https://github.com/FadliSutaji" target="_blank" rel="noreferrer">GITHUB ↗</a>
            </div>
          </div>
        </div>
      )}

      <main>
        {/* 1. Hero */}
        <section id="home" className="hero">
          <div className="hero-sticky">
          <div className="hero-top" style={{opacity: 1 - heroProg, transform: `translateX(${heroProg * 5}vw)`}}>
            <div className="hero-kicker">
              NETWORK &amp; IOT ENGINEER<br />
              UGM — YOGYAKARTA
            </div>
            <h1 className="hero-h1">
              Dari sensor di meja kerja ke jaringan di lapangan.
            </h1>
          </div>

          <div className="hero-bottom" style={{opacity: 1 - heroProg}}>
            <h2 className="hero-display">
              Fadli Sutaji Muidita
            </h2>
            <div className="plus-row">
              <span className="plus-item"><span>+</span><span>01 / FADLI</span></span>
              <a href="#approach" className="plus-item"><span>SCROLL TO EXPLORE ↓</span><span>+</span></a>
            </div>
          </div>
          <div className="hero-statement" style={{opacity: heroProg, transform: `translateX(${(1-heroProg)*-8}vw)`}}>
            <h2>Satu sinyal.<br />Dari sensor ke <em>server.</em></h2>
          </div>
          </div>
        </section>
        <section id="approach" className="thinking">
          <div className="micro">02 / ENGINEERING APPROACH</div>
          <h2 className="thinking-heading">
            <span className="line-1">Dari perangkat.</span>
            <span className="line-2">Sampai ke server.</span>
          </h2>
          <div className="thinking-grid">
            <EyeTrackingMark />
            <div>
              <p className="thinking-lead">
                Menghubungkan perangkat keras, jaringan, dan backend dalam satu sistem yang terukur.
              </p>
              <p className="thinking-body">
                Saya mahasiswa D4 Teknologi Rekayasa Internet UGM. Saya menguji failover MikroTik, membangun deteksi APD berbasis visi komputer (WeldGuard), serta merancang pemantauan metrik server (NetPulse).
              </p>
              <div className="pill-tags">
                <span className="pill-tag">IOT / ESP32</span>
                <span className="pill-tag">NETWORKING</span>
                <span className="pill-tag">CLOUD &amp; BACKEND</span>
                <span className="pill-tag">COMPUTER VISION</span>
              </div>
              <a href={aboutHref} className="approach-cta">
                <span>ABOUT MY APPROACH</span>
                <span>→</span>
              </a>
            </div>
          </div>
        </section>

        {/* 3. Selected Work */}
        <ProfileSlides />
        <section id="works" className="works">
          <div className="works-header">
            <h2 className="works-title">
              Selected<br />work<span className="works-count">(03)</span>
            </h2>
            <div className="works-sub">
              <p>Eksplorasi sistem jaringan, otomasi IoT, dan infrastruktur cloud.</p>
              <div className="micro">SELECTED PROJECTS</div>
            </div>
          </div>

          <div className="work-grid">
            {WORKS.map((w, i) => (
              <button
                key={w.id}
                className="work-card"
                onClick={() => window.open(w.url, '_blank', 'noopener,noreferrer')}
                onPointerMove={(e) => {
                  const thumb = e.currentTarget.querySelector('.work-thumb');
                  const lens = e.currentTarget.querySelector('.work-lens');
                  if (!thumb || !lens) return;
                  const r = thumb.getBoundingClientRect();
                  lens.style.left = `${e.clientX - r.left}px`;
                  lens.style.top = `${e.clientY - r.top}px`;
                }}
              >
                <div className={`work-thumb preview-${w.id}`}>
                  <img src={`assets/project-${w.id}.webp`} alt={w.previewAlt} />
                  <span className="work-lens" aria-hidden="true" />
                  <span className="work-index">0{i + 1} / 03</span>
                  <span className="work-view-pill">VIEW PROJECT ↗</span>
                </div>
                <div className="work-meta">
                  <div>
                    <div className="work-cat">{w.category}</div>
                    <h3 className="work-name">{w.name}</h3>
                    <p className="work-desc">{w.desc}</p>
                  </div>
                  <span className="work-arrow-btn" aria-hidden="true">↗</span>
                </div>
              </button>
            ))}
          </div>

          <div className="works-bottom">
            <a href="https://github.com/FadliSutaji" target="_blank" rel="noreferrer" className="all-projects-link">
              ALL PROJECTS ON GITHUB ↗
            </a>
          </div>
        </section>

        {/* 4. Sticky 3D Scroll Narrative */}
        <section id="motion" className="motion-track">
          <div className="motion-sticky">
            <div className="motion-top">
              <h2 className="motion-title">
                <span>From prototype</span>
                to production.
              </h2>
              <div className="micro" style={{ color: 'var(--dark-muted)', textAlign: 'right' }}>
                04 / IDEA &amp; INFRASTRUCTURE<br />SCROLL TO TRANSFORM
              </div>
            </div>

            <div key={chapterIdx} className={`motion-stage chapter-${chapterIdx+1}`} style={{opacity: 1-clamp((motionProg-.70)/.12)}}>
              <div className="motion-chapter-tag">{chapter.label}</div>
              <p className="motion-chapter-copy">{chapter.copy}</p>
            </div>

            <a className="motion-contact" href="#contact" style={{opacity: easeScroll((motionProg-.78)/.18), transform: `scale(${.82+.18*easeScroll((motionProg-.78)/.18)})`, visibility: motionProg>.78 ? 'visible' : 'hidden'}} aria-label="get touch in">{Array.from('get touch in',(ch,i) => <span aria-hidden="true" key={i} style={{'--dx':(i-5)*7+'vw','--dy':(i%2 ? -1 : 1)*(12+i%4*4)+'vh','--turn':(i%2 ? -1 : 1)*70+'deg'}}>{ch===' ' ? '\u00a0' : ch}</span>)}</a>
            <div className="motion-bottom">
              <div className="motion-progress-bar">
                <div className="motion-progress-fill" style={{ width: `${Math.round(motionProg * 100)}%` }} />
              </div>
              <div className="motion-foot-row">
                <span>{chapter.num}</span>
                <span>SCROLL TO EXPLORE ↓</span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Dark Contact Footer */}
        <footer id="contact" className="contact-footer">
          <div className="contact-center">
            <div className="plus-row" style={{ justifyContent: 'center', gap: '16px', color: 'var(--dark-muted)' }}>
              <span>+</span><span>05 / IS YOUR NEXT SYSTEM READY?</span><span>+</span>
            </div>
            <h2 className="contact-headline" aria-label="Let’s create together.">
              {['Let’s create','together.'].map((line,row) => <span className="contact-line" key={line} aria-hidden="true">{Array.from(line,(letter,i) => <span key={i} className={letter==='.'?'dot':''} style={{animationDelay: `${(i+row*5)*-.13}s`}}>{letter===' ' ? '\u00a0' : letter}</span>)}</span>)}
            </h2>
            <p className="contact-lead">
              Terbuka untuk kolaborasi riset, magang Network/Cloud Engineering, dan proyek IoT.
            </p>
            <a href="https://github.com/FadliSutaji" target="_blank" rel="noreferrer" className="contact-cta">
              <span className="contact-cta-dot" />
              <span>START A CONVERSATION ↗</span>
            </a>
          </div>

          <div className="footer-meta">
            <div>
              <div className="footer-meta-label">CERTIFICATIONS</div>
              <div>TP-Link OCNA Routing &amp; Switching · Wireless</div>
            </div>
            <div>
              <div className="footer-meta-label">ELSEWHERE</div>
              <a href="https://github.com/FadliSutaji" target="_blank" rel="noreferrer">GitHub ↗</a>
            </div>
            <div>
              <div className="footer-meta-label">BASED IN</div>
              <div>YOGYAKARTA, INDONESIA · Fadli Sutaji Muidita</div>
            </div>
          </div>
        </footer>
      </main>

      <ProjectDialog
        project={WORKS[selected]}
        dialogRef={dialogRef}
        relay={relay}
        simOn={simOn}
        setSimOn={setSimOn}
      />
    </div>
  );
}

createRoot(document.getElementById('app')).render(<App />);
