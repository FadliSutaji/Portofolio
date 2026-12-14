import React,{useEffect,useRef,useState} from 'react';
import {events,featuredEvent,stepEvent} from './event-data.mjs';
import {compactLayout,revealInRail} from './responsive-stage.mjs';
import './event.css';

export default function EventExperience({selected,onSelect}) {
  const dialog=useRef(null);
  const selectButtons=useRef([]);
  const [artifactIndex,setArtifactIndex]=useState(0);
  const event=events[selected];
  const artifact=event.gallery?.[artifactIndex];
  useEffect(()=>{
    if(matchMedia(compactLayout).matches)revealInRail(selectButtons.current[selected]);
  },[selected]);
  const chooseRelative=delta=>onSelect(stepEvent(selected,delta));
  const openGallery=()=>{
    setArtifactIndex(0);
    dialog.current.showModal();
  };
  const selectWithKeys=e=>{
    let target;
    const focused=selectButtons.current.indexOf(e.target);
    const start=focused<0?selected:focused;
    if(e.key==='ArrowLeft') target=stepEvent(start,-1);
    if(e.key==='ArrowRight') target=stepEvent(start,1);
    if(e.key==='Home') target=0;
    if(e.key==='End') target=events.length-1;
    if(target===undefined) return;
    e.preventDefault();
    onSelect(target);
    selectButtons.current[target]?.focus();
  };
  return <section className="film-panel panel-event" aria-labelledby="experience-heading">
    <div className="event-info">
      <h2 id="experience-heading" className="chapter-label"><i/> Organizational &amp; Event Experiences</h2>
      <div aria-live="polite"><div className="event-copy" key={event.id}>
        <p className="event-date">{selected===featuredEvent && <span>Featured</span>}{event.date}</p>
        <h3>{event.name}</h3>
        <p className="event-role">{event.role}</p>
        <p className="event-story">{event.story}</p>
      </div></div>
      {event.gallery?.length>0 && <button className="event-open-gallery" onClick={openGallery}>
        <img src={'assets/events/'+event.gallery[0].file} alt="" />
        <span><strong>Lihat dokumentasi</strong><small>{event.gallery.length} foto</small></span>
        <span aria-hidden="true">↗</span>
      </button>}
    </div>
    <p className="event-scene"><span aria-hidden="true"/>Ilustrasi venue <span className="scene-slash">/</span> {event.scene}</p>
    <div className="event-dock">
      <div className="event-toolbar">
        <span>Pilih pengalaman</span>
        <div className="event-paging">
          <button type="button" onClick={()=>{if(selected>0)chooseRelative(-1);}} aria-disabled={selected===0} aria-label="Event sebelumnya">←</button>
          <span>{String(selected+1).padStart(2,'0')} / 07</span>
          <button type="button" onClick={()=>{if(selected<events.length-1)chooseRelative(1);}} aria-disabled={selected===events.length-1} aria-label="Event berikutnya">→</button>
        </div>
      </div>
      <div className="event-selector" role="group" aria-label="Timeline acara" onKeyDown={selectWithKeys}>
        {events.map((item,i)=>
          <button type="button" key={item.id} ref={element=>{selectButtons.current[i]=element;}} aria-pressed={selected===i}
            onClick={()=>onSelect(i)} aria-label={item.name+' / '+item.date} data-event-id={item.id}>
            <span className="event-selector-dot" aria-hidden="true"/><small>{item.date}</small><strong>{item.short}</strong>
          </button>
        )}
      </div>
    </div>

    <dialog ref={dialog} className="event-gallery" aria-labelledby="event-artifact-title" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}>
      <article className="event-gallery-inner">
        <header><p>{event.date}</p><form method="dialog"><button autoFocus aria-label="Tutup dokumentasi acara">Tutup ×</button></form></header>
        <h3 id="event-artifact-title">{event.name}</h3>
        {artifact && <figure>
          <img src={'assets/events/'+artifact.file} alt={artifact.caption}/>
          <figcaption><strong>{artifact.label}</strong>{artifact.caption}</figcaption>
        </figure>}
        {(event.gallery?.length??0)>1 && <div className="event-gallery-tabs" role="group" aria-label="Pilih foto">
          {event.gallery.map((item,i)=><button key={item.file} aria-pressed={artifactIndex===i} onClick={()=>setArtifactIndex(i)}>{item.label}</button>)}
        </div>}
      </article>
    </dialog>
  </section>;
}
