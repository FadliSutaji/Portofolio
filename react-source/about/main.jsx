import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {education,profileBio,skills,credentials} from '../profile-data.mjs';
import {events,featuredEvent} from '../event-data.mjs';
import {aboutChapters} from './story.mjs';
import {compactLayout,revealInRail} from '../responsive-stage.mjs';
import {mountStudio} from './studio.js';
import '../film.css';
import './studio.css';

function App(){
 const host=useRef(null), rail=useRef(null);
 const [active,setActive]=useState(0);
 const [skill,setSkill]=useState(0);
 const [expanded,setExpanded]=useState(false);
 const [name,technologies,project,url]=skills[skill];
 useLayoutEffect(()=>{
   const restore=()=>{
     const id=location.hash.slice(1);
     if(aboutChapters.some(ch=>ch.id===id))document.getElementById(id)?.scrollIntoView({behavior:'instant'});
     else if(Number.isFinite(history.state?.studioScroll))scrollTo({top:history.state.studioScroll,behavior:'instant'});
   };
   const previous=history.scrollRestoration;
   history.scrollRestoration='manual';
   restore();window.addEventListener('popstate',restore);
   return ()=>{history.scrollRestoration=previous;window.removeEventListener('popstate',restore);};
 },[]);
 useEffect(()=>{
   let cleanup;
   try{cleanup=mountStudio(host.current);}
   catch(error){host.current.dataset.webgl='fallback';console.warn('Studio 3D unavailable',error);}
   const nodes=aboutChapters.map(ch=>document.getElementById(ch.id));
   const update=()=>{
     const index=nodes.findLastIndex(n=>n.getBoundingClientRect().top<=innerHeight*.46);
     setActive(Math.max(0,index));
     const full=document.documentElement.scrollHeight-innerHeight;
     document.documentElement.style.setProperty('--about-progress',full>0?scrollY/full:0);
   };
   update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
   return ()=>{cleanup?.();window.removeEventListener('scroll',update);window.removeEventListener('resize',update);};
 },[]);
 useEffect(()=>{
   if(matchMedia(compactLayout).matches)revealInRail(rail.current?.children[active]);
 },[active]);
 const follow=(e,id)=>{
   if(e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
   e.preventDefault();
   if(location.hash!=='#'+id){
     history.replaceState({...history.state,studioScroll:scrollY},'',location.href);
     history.pushState(null,'','#'+id);
   }
   document.getElementById(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 };
 return <>
   <div className="studio-canvas" ref={host} aria-hidden="true"/>
   <div className="studio-shade" aria-hidden="true"/>
   <header className="film-header studio-header">
     <a href="../#atelier" className="wordmark"><span className="wordmark-icon" aria-hidden="true"><i/><i/><i/></span><span>Sutaji<span className="wordmark-period">.</span></span></a>
     <nav aria-label="Navigasi situs"><a href="../#projects">Proyek</a><a href="../#events">Pengalaman</a><a className="header-contact" href="../#about">Kembali ke Atelier <span>↗</span></a></nav>
   </header>
   <main className="studio-journal">
     <section id="perkenalan" className="studio-chapter">
       <div className="studio-story">
         <p className="chapter-label"><i/> Tentang saya</p>
         <h1>Fadli Sutaji<br/>Muidita<span>.</span></h1>
         <p>{profileBio}</p>
         <p>Di portofolio ini, satu sinyal menghubungkan eksperimen ESP32, praktik jaringan, dan pemantauan server. Di baliknya ada kebiasaan yang saya bawa ke ruang kuliah dan kepanitiaan: menelusuri apa yang terjadi sebelum sebuah sistem bisa dioperasikan.</p>
         <a className="hero-action" href="#pendidikan" onClick={e=>follow(e,'pendidikan')}>Baca perjalanan <span>↓</span></a>
       </div>
     </section>
     <section id="pendidikan" className="studio-chapter">
       <div className="studio-story">
         <p className="chapter-label"><i/> Pendidikan</p>
         <h2>{education.name}</h2>
         <p className="studio-deck">{education.degree} · Sekolah Vokasi</p>
         <dl className="profile-facts"><div><dt>Periode</dt><dd>{education.period}</dd></div><div><dt>Fokus</dt><dd>{education.focus}</dd></div></dl>
         <p>Studi jaringan membawa saya dari membaca topologi ke mencoba jalur cadangan dalam lab MikroTik. Di sistem dan cloud, fokusnya bergeser ke bagaimana layanan berjalan dan bagaimana kondisinya bisa diamati.</p>
         <a className="text-link" href="../#network">Buka lab jaringan di Atelier ↗</a>
       </div>
     </section>
     <section id="keahlian" className="studio-chapter">
       <div className="studio-story">
         <p className="chapter-label"><i/> Keahlian</p><h2>Dari meja ke sistem.</h2>
         <p>Jelajahi teknologi yang saya pakai, beserta proyek yang memberi konteks penggunaannya.</p>
         <div className="skill-switch" role="group" aria-label="Pilih kelompok keahlian">
         {skills.map(([label],i)=><button key={label} aria-pressed={skill===i} onClick={()=>setSkill(i)}>{label}</button>)}
         </div>
         <div className="studio-readout" aria-live="polite"><h3>{name}</h3><p>{technologies}</p><a className="text-link" href={url} target="_blank" rel="noreferrer">{project} ↗</a></div>
       </div>
     </section>
     <section id="kredensial" className="studio-chapter">
       <div className="studio-story">
         <p className="chapter-label"><i/> Kredensial</p><h2>Rekam belajar.</h2>
         <p className="studio-deck">Sertifikasi dan pelatihan</p>
         <ul className="studio-credentials" id="studio-credentials">
          {(expanded?credentials:credentials.slice(0,5)).map(([title,issuer,date,link,action])=>
           <li key={title}><span><strong>{title}</strong><small>{[issuer,date].filter(Boolean).join(' · ')}</small></span>
           {link&&<a href={link} target="_blank" rel="noreferrer" aria-label={action+' untuk '+title}>↗</a>}</li>)}
         </ul>
         <button className="text-link" aria-expanded={expanded} aria-controls="studio-credentials" onClick={()=>setExpanded(!expanded)}>
           {expanded?'Ringkas daftar':'Lihat semua '+credentials.length+' kredensial'} <span>{expanded?'−':'+'}</span>
         </button>
       </div>
     </section>
     <section id="perjalanan" className="studio-chapter">
       <div className="studio-story">
         <p className="chapter-label"><i/> Perjalanan</p><h2>Di balik panggung.</h2>
         <p className="studio-deck">Dari alur prosesi dan logistik ke kesiapan teknis acara.</p>
         <ol className="studio-roles">
          {[events[0],events[1],events[featuredEvent]].map(event=><li key={event.id}><span>{event.date}</span><strong>{event.name} · {event.role}</strong><p>{event.story}</p></li>)}
         </ol>
         <div className="closing-links"><a className="hero-action" href="../#events">Jelajahi tujuh event ↗</a><a className="text-link" href="../#contact">Kontak ↗</a></div>
       </div>
     </section>
   </main>
   <nav className="film-rail studio-rail" aria-label="Bab About">
     <span className="rail-index"><b>{String(active+1).padStart(2,'0')}</b> / 05</span>
     <div className="film-steps" ref={rail}>{aboutChapters.map((ch,i)=><a className="film-step" key={ch.id} href={'#'+ch.id} aria-current={active===i?'step':undefined} onClick={e=>follow(e,ch.id)}>{ch.label}</a>)}</div>
     <a className="rail-top" href="#perkenalan" onClick={e=>follow(e,'perkenalan')} aria-label="Kembali ke awal">↑</a>
     <div className="film-progress" aria-hidden="true"><i/></div>
   </nav>
 </>;
}
createRoot(document.getElementById('profile-app')).render(<App/>);
