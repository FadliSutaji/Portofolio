import React, { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Film from './Film.jsx';
import {chapters, storyEnd, scrollLength} from './story.mjs';
import {events,featuredEvent} from './event-data.mjs';
import {education,skills,credentials} from './profile-data.mjs';
import './film.css';
import EventExperience from './EventExperience.jsx';

const projects=[
  {
    id:'signal', asset:'weldguard', title:'WeldGuard', field:'Industrial IoT',
    description:'Sistem pengenalan helm dan sarung tangan dari kamera untuk mengendalikan relay melalui ESP32.',
    context:'Bagaimana hasil pengenalan APD bisa menjadi keputusan di perangkat?',
    method:'Kamera dan model visi komputer mengenali kondisi APD. Hasilnya dikirim ke ESP32 untuk mengatur relay.',
    evidence:'Diagram blok menunjukkan hubungan kamera, pemrosesan, dan relay.',
    alt:'Diagram blok sistem WeldGuard', url:'https://github.com/FadliSutaji/WeldGuard',
    labels:['Kamera','Pemeriksaan APD','Relay'], states:['Relay nonaktif','Relay aktif'],
    actions:['Lengkapi APD','Lepas APD']
  },
  {
    id:'network', asset:'infra', title:'IT Infrastructure Lab', field:'Network engineering',
    description:'Eksperimen MikroTik untuk melihat bagaimana trafik berpindah saat koneksi ISP utama terputus.',
    context:'Satu jalur ISP menjadi titik kegagalan apabila koneksi itu putus.',
    method:'Konfigurasi dua jalur WAN di MikroTik dan uji putusnya jalur primer untuk memeriksa pengalihan trafik.',
    evidence:'Topologi Lab 03 memperlihatkan kedua jalur. Repositori memuat langkah dan pengujian failover.',
    alt:'Topologi failover dua ISP dari dokumentasi Lab 03', url:'https://github.com/FadliSutaji/it-infra-lab',
    labels:['Router','WAN utama','WAN cadangan'], states:['Trafik melalui ISP utama','Trafik beralih ke ISP cadangan'],
    actions:['Putuskan WAN utama','Pulihkan WAN utama']
  },
  {
    id:'telemetry', asset:'netpulse', title:'NetPulse', field:'Cloud & backend',
    description:'Pemantauan metrik dan heartbeat VPS. Saya berperan sebagai Project Lead dan Core Backend.',
    context:'Beberapa server perlu dipantau dari satu tempat agar status layanan mudah dibaca.',
    method:'Backend mengumpulkan heartbeat dan metrik server, kemudian menampilkannya pada dashboard.',
    evidence:'Tangkapan dashboard memperlihatkan contoh status server dan ringkasan metrik.',
    alt:'Dashboard demo NetPulse yang menampilkan status server', url:'https://github.com/FadliSutaji/NetPulse',
    labels:['VPS','Heartbeat','Dashboard'], states:['Heartbeat diterima','Heartbeat tidak diterima'],
    actions:['Hentikan heartbeat','Lanjutkan heartbeat']
  }
];

function Wordmark() {
  return <a className="wordmark" href="#atelier" aria-label="Sutaji, kembali ke Atelier">
    <span className="wordmark-icon" aria-hidden="true"><i/><i/><i/></span><span>Sutaji<span className="wordmark-period">.</span></span>
  </a>;
}

function Chapter({side='left', className='', children}) {
  return <section className={`film-panel panel-${side} ${className}`}>{children}</section>;
}
function ProjectLink({ project, onOpen }) {
  return <button type="button" className="text-link" onClick={()=>onOpen(project.id)}>
    <span>Lihat {project.title}</span><span aria-hidden="true">↗</span>
  </button>;
}

function CaseStudy({project, dialogRef, toggled, setToggled}) {
  return <dialog className="case-dialog" ref={dialogRef} aria-labelledby="case-title" onClick={e=>{if(e.target===e.currentTarget) e.currentTarget.close();}}>
    <article className="case-inner">
      <header className="case-header">
        <span>{project.field}</span>
        <form method="dialog"><button autoFocus aria-label="Tutup studi kasus" className="close-case">Tutup <span aria-hidden="true">×</span></button></form>
      </header>
      <h2 id="case-title">{project.title}</h2><p className="case-lead">{project.description}</p>
      <figure className={'case-preview preview-'+project.asset}>
        <img src={'assets/project-'+project.asset+'.webp'} alt={project.alt}/>
        <figcaption>{project.evidence}</figcaption>
      </figure>
      <dl className="case-decisions">
        <div><dt>Konteks</dt><dd>{project.context}</dd></div>
        <div><dt>Pendekatan</dt><dd>{project.method}</dd></div>
      </dl>
      <section className="case-demo" aria-label="Simulasi alur sistem">
        <h3>Simulasi alur</h3>
        <div className="mini-flow" data-toggled={toggled} aria-hidden="true">{project.labels.map(label=><span key={label}>{label}</span>)}</div>
        <output aria-live="polite">{project.states[Number(toggled)]}</output>
        <button aria-pressed={toggled} onClick={()=>setToggled(!toggled)}>{project.actions[Number(toggled)]}</button>
      </section>
      <a className="text-link" href={project.url} target="_blank" rel="noreferrer">Baca dokumentasi di GitHub <span aria-hidden="true">↗</span></a>
    </article>
  </dialog>;
}

function SkillDeck() {
  const [active,setActive]=useState(0);
  const [name,content,project,url]=skills[active];
  return <>
    <div className="skill-switch" role="group" aria-label="Kelompok keahlian">
      {skills.map(([label],index)=><button key={label} aria-pressed={index===active} onClick={()=>setActive(index)}>{label}</button>)}
    </div>
    <div className="skill-readout" aria-live="polite">
      <strong>{name}</strong>
      <p>{content}</p>
      <a className="text-link" href={url} target="_blank" rel="noreferrer">Contoh di {project} ↗</a>
    </div>
  </>;
}

const credentialSpotlight=[0,1,4,11];

function App() {
  const track=useRef(null), dialog=useRef(null);
  const [selected,setSelected]=useState(0);
  const [toggled,setToggled]=useState(false);
  const [eventIndex,setEventIndex]=useState(featuredEvent);
  useLayoutEffect(()=>{
    const priorRestoration=history.scrollRestoration;
    history.scrollRestoration='manual';
    const restore=()=>{
      const id=location.hash.slice(1);
      if(chapters.some(chapter=>chapter.id===id)){
        document.getElementById(id)?.scrollIntoView({behavior:'instant'});
      } else if(Number.isFinite(history.state?.atelierScroll)){
        scrollTo({top:history.state.atelierScroll,behavior:'instant'});
      }
    };
    restore();
    window.addEventListener('popstate',restore);
    return ()=>{
      window.removeEventListener('popstate',restore);
      history.scrollRestoration=priorRestoration;
    };
  },[]);
  const moveToChapter=event=>{
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const href=event.target.closest('a')?.getAttribute('href');
    const id=href?.startsWith('#')?href.slice(1):null;
    if(!chapters.some(chapter=>chapter.id===id)) return;
    event.preventDefault();
    if(location.hash!==href){
      history.replaceState({...history.state,atelierScroll:scrollY},'',location.href);
      history.pushState(null,'',href);
    }
    document.getElementById(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  const selectEventById=id=>{
    const index=events.findIndex(event=>event.id===id);
    if(index!==-1) setEventIndex(index);
  };
  const openCase=id=>{
    const index=projects.findIndex(project=>project.id===id);
    if(index<0 || dialog.current.open) return;
    setSelected(index);
    setToggled(false);
    dialog.current.showModal();
    dialog.current.scrollTop=0;
  };
  return <>
    <main className="film-track" ref={track} style={{'--film-height': (scrollLength+100)+'svh'}} data-active="0" onClick={moveToChapter}>
      {chapters.map(chapter=><span className="film-anchor" key={chapter.id} id={chapter.id} style={{top:`${(chapter.target/storyEnd)*scrollLength}svh`}} />)}
      <div className="film-viewport">
        <Film track={track} onInspect={openCase} selectedEvent={eventIndex} onEventSelect={selectEventById} />
        <div className="film-vignette" aria-hidden="true" />
        <header className="film-header">
          <Wordmark />
          <nav aria-label="Navigasi utama"><a href="#projects">Proyek</a><a href="#events">Pengalaman</a><a href="./about/">Tentang</a><a className="header-contact" href="#contact">Kontak <span aria-hidden="true">↗</span></a></nav>
        </header>

        <Chapter className="opening-panel">
          <p className="chapter-label"><i/> Atelier IoT</p>
          <h1>Dari sensor<br/>ke server<span>.</span></h1>
          <p className="opening-person">Fadli Sutaji Muidita</p>
          <p>Portofolio rekayasa IoT, jaringan, dan infrastruktur.</p>
          <a className="hero-action" href="#about">Jelajahi Atelier <span aria-hidden="true">↓</span></a>
        </Chapter>

        <Chapter className="profile-panel">
          <p className="chapter-label"><i/> About Me</p>
          <h2>Fadli Sutaji<br/>Muidita.</h2>
          <p>Saya mahasiswa Teknologi Rekayasa Internet di UGM. Saya menaruh perhatian pada titik pertemuan antara perangkat, jaringan, dan infrastruktur yang menjalankannya.</p>
          <p>Dari eksperimen failover sampai produksi acara, saya menikmati pekerjaan yang mengubah rencana teknis menjadi sistem yang bisa dioperasikan.</p>
          <a className="text-link" href="./about/">Baca profil lengkap <span aria-hidden="true">↗</span></a>
        </Chapter>

        <Chapter className="profile-panel education-panel">
          <p className="chapter-label"><i/> Education</p>
          <h2>{education.name}.</h2>
          <dl className="profile-facts">
            <div><dt>Program</dt><dd>{education.degree}</dd></div>
            <div><dt>Periode</dt><dd>{education.period}</dd></div>
            <div><dt>Fokus</dt><dd>{education.focus}</dd></div>
          </dl>
        </Chapter>

        <Chapter className="profile-panel skills-panel">
          <p className="chapter-label"><i/> Technical Skills</p>
          <h2>Yang saya pakai<br/>untuk membangun.</h2>
          <SkillDeck/>
        </Chapter>

        <Chapter>
          <p className="chapter-label"><i/> Dari perangkat</p>
          <h2>Ketika kamera<br/>memberi sinyal.</h2>
          <p>Di WeldGuard, hasil deteksi APD mengatur relay melalui ESP32. Board yang terbuka memperlihatkan komponen di balik keputusan itu.</p>
          <ProjectLink project={projects[0]} onOpen={openCase}/>
        </Chapter>

        <Chapter side="right">
          <p className="chapter-label"><i/> Lewat jaringan</p>
          <h2>Saat satu<br/>jalur putus.</h2>
          <p>Rak mempertemukan dua jalur WAN. Di lab MikroTik, saya memutus jalur utama untuk menguji apakah trafik berpindah ke cadangan.</p>
          <ProjectLink project={projects[1]} onOpen={openCase}/>
        </Chapter>

        <Chapter>
          <p className="chapter-label"><i/> Sampai ke backend</p>
          <h2>Server punya<br/>detak.</h2>
          <p>NetPulse mengumpulkan heartbeat dan metrik VPS. Sinyal yang sama kini bisa dibaca sebagai kondisi layanan.</p>
          <ProjectLink project={projects[2]} onOpen={openCase}/>
        </Chapter>

        <Chapter className="profile-panel credentials-panel">
          <p className="chapter-label"><i/> Certifications &amp; Credentials</p>
          <h2>Sertifikasi<br/>dan pelatihan.</h2>
          <ul className="credential-list">
            {credentialSpotlight.map(i=>{
              const [name,issuer,date,url,action]=credentials[i];
              return <li key={name}><span><strong>{name}</strong><small>{[issuer,date].filter(Boolean).join(' · ')}</small></span><a href={url} target="_blank" rel="noreferrer" aria-label={action+' untuk '+name}>↗</a></li>;
            })}
          </ul>
          <a className="text-link" href="./about/#kredensial">Semua kredensial ↗</a>
        </Chapter>

        <EventExperience selected={eventIndex} onSelect={setEventIndex}/>

        <Chapter side="wide" className="project-panel">
          <p className="chapter-label"><i/> Engineering Journey</p>
          <h2>Tiga proyek.<br/>Satu alur.</h2>
          <div className="film-projects">{projects.map((project,index)=>
            <button type="button" key={project.id} onClick={()=>openCase(project.id)}>
              <div className={'project-image preview-'+project.asset}><img src={'assets/project-'+project.asset+'.webp'} alt={project.alt}/></div>
              <span className="project-tag">{['01 / Sense','02 / Route','03 / Observe'][index]}</span>
              <strong>{project.title}</strong><span className="project-arrow" aria-hidden="true">↗</span>
            </button>
          )}</div>
        </Chapter>

        <Chapter className="closing-panel">
          <p className="chapter-label"><i/> Contact &amp; Cinematic Closing</p>
          <h2>Mari terhubung.</h2>
          <p>Saya tertarik pada kolaborasi yang mempertemukan perangkat, jaringan, dan operasi infrastruktur. Temukan saya dan dokumentasi proyek di GitHub.</p>
          <div className="closing-links">
            <a className="hero-action" href="https://github.com/FadliSutaji" target="_blank" rel="noreferrer">Profil GitHub <span aria-hidden="true">↗</span></a>
            <a className="text-link" href="./about/">Profil lengkap <span aria-hidden="true">↗</span></a>
          </div>
          <footer className="film-credit">Fadli Sutaji Muidita <span/> Yogyakarta, Indonesia</footer>
        </Chapter>

        <nav className="film-rail" aria-label="Bab Atelier">
          <span className="rail-index"><b data-current-step>01</b> / {chapters.length}</span>
          <div className="film-steps">{chapters.map((chapter,i)=>
            <a key={chapter.id} className="film-step" href={'#'+chapter.id} aria-current={i===0?'step':undefined}>{chapter.label}</a>
          )}</div>
          <a className="rail-top" href="#atelier" aria-label="Kembali ke awal">↑</a>
          <div className="film-progress" aria-hidden="true"><i/></div>
        </nav>
      </div>
    </main>
    <CaseStudy project={projects[selected]} dialogRef={dialog} toggled={toggled} setToggled={setToggled}/>
  </>;
}

createRoot(document.getElementById('app')).render(<App/>);
