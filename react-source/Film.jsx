import { useEffect, useRef } from 'react';
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld } from './film-world.js';
import {shotAt} from './film-timeline.js';
import {renderProfile} from './render-profile.js';
import {createBloomPass,createBloomOutput} from './bloom-pass.js';
import {applyStageCamera, compactLayout, portraitShot, revealInRail, stageFraming} from './responsive-stage.mjs';
import {adaptiveRenderScale} from './render-scale.mjs';
import {clamp, range, chapters, storyEnd as end, chapterAt, titleWeight, venueWeight} from './story.mjs';

export default function Film({track, onInspect, selectedEvent, onEventSelect}) {
  const mount=useRef(null);
  const inspect=useRef(onInspect);
  const event=useRef({selectedEvent,onEventSelect});
  inspect.current=onInspect;
  event.current={selectedEvent,onEventSelect};
  useEffect(() => {
    const host=mount.current, root=track.current;
    const panels=Array.from(root.querySelectorAll('.film-panel'));
    const steps=Array.from(root.querySelectorAll('.film-step'));
    const labels=root.querySelectorAll('[data-current-step]');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const pointer=new T.Vector2(10,10);
    const ray=new T.Raycaster();
    const aim=new T.Vector3();
    const shot={eye:new T.Vector3(),aim:new T.Vector3(),sky:new T.Color()};
    const compact=matchMedia(compactLayout);
    let budget=adaptiveRenderScale(compact.matches), scale=1;
    const nativeRatio=()=>Math.min(devicePixelRatio,compact.matches?1.25:1.5);
    let renderer, stage, composer, bloom, output, profile;
    const camera=new T.PerspectiveCamera(40,1,.12,100);
    try {
      renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(nativeRatio());
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFShadowMap;
      renderer.shadowMap.autoUpdate=false;
      stage=buildWorld(renderer);
      composer=new EffectComposer(renderer);
      const probe=window.__sutajiPerf?.probe;
      const native=probe==='no-bloom'||probe==='native-bloom';
      const size=new T.Vector2(1,1);
      bloom=native?new UnrealBloomPass(size,.18,.34,1.0):createBloomPass(size,.18,.34,1.0);
      output=native?new OutputPass():createBloomOutput(bloom);
      composer.addPass(new RenderPass(stage.world,camera));
      composer.addPass(bloom);
      composer.addPass(output);
      profile=renderProfile(renderer);
      if(profile?.config.probe==='no-bloom')bloom.enabled=false;
      if(profile?.config.probe==='no-shadow')renderer.shadowMap.enabled=false;
      if(probe==='scaled'||probe==='scaled90'){
        const ratio=probe==='scaled'?.8:.9;
        renderer.setPixelRatio(ratio);
        composer.setPixelRatio(ratio);
      }
      host.append(renderer.domElement);
      host.dataset.webgl='ready';
    } catch (error) {
      console.error('Atelier WebGL fallback',error);
      renderer?.dispose();
      renderer=null;
      host.dataset.webgl='fallback';
    }
    let current=readTime(), frame=0, previousTime=0, displayed=-1, elapsed=0;
    let nextHover=0, isDirty=true, hovering=false, lastX=0,lastY=0;
    let previousPanelTime=-1, width=0, height=0;
    const panelWeights=new Array(panels.length);
    let lastRendered=-1, lastDraw=0, lastEvent=-1, shadowTime=-1, lastShadow=-Infinity;
    const shadowAim=new T.Vector3(Infinity,Infinity,Infinity);
    const resize=()=>{
      const {clientWidth:w,clientHeight:h}=host;
      width=w;height=h;
      renderer?.setSize(w,h,false);
      composer?.setSize(w,h);
      camera.aspect=w/Math.max(1,h);
      camera.updateProjectionMatrix();
      lastDraw=0;
    };
    function syncLayout(){
      scale=1; budget=adaptiveRenderScale(compact.matches);
      renderer?.setPixelRatio(nativeRatio()); composer?.setPixelRatio(nativeRatio());
      resize();
    }
    compact.addEventListener('change',syncLayout);
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(host);
    function readTime(){return clamp(-root.getBoundingClientRect().top/Math.max(1,root.offsetHeight-host.offsetHeight))*end;}
    function pick(x,y) {
      if(!stage) return null;
      const inVenue=venueWeight(current)>.68;
      if(!inVenue && !(current<.54 || (current>3.7 && current<6.48))) return null;
      const rect=host.getBoundingClientRect();
      pointer.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
      ray.setFromCamera(pointer,camera);
      const hit=ray.intersectObjects(inVenue?stage.venue.markers:stage.targets,false)[0]?.object.userData.target;
      return hit?{id:hit,inVenue}:null;
    }
    const move=event=>{if(event.pointerType==='touch')return;lastX=event.clientX;lastY=event.clientY;isDirty=true;hovering=true;};
    const leave=()=>{host.classList.remove('can-inspect');isDirty=false;hovering=false;};
    const click=pointerEvent=>{
      const hit=pick(pointerEvent.clientX,pointerEvent.clientY);
      if(hit?.inVenue) event.current.onEventSelect(hit.id);
      else if(hit) inspect.current(hit.id);
    };
    host.addEventListener('pointermove',move);
    host.addEventListener('pointerleave',leave);
    host.addEventListener('click',click);
    function draw(now) {
      const workStart=profile?performance.now():0;
      const rect=root.getBoundingClientRect();
      const inView=rect.bottom>0 && rect.top<innerHeight;
      const floor=clamp(-rect.top/Math.max(1,root.offsetHeight-host.offsetHeight))*end;
      const interval=now-previousTime;
      const dt=Math.min(.055,interval/1000);
      previousTime=now;
      const diff=floor-current;
      current = reduce.matches || Math.abs(diff)>1.15 || Math.abs(diff)<.00025
        ? floor : current+diff*(1-Math.exp(-dt*14));
      const active=chapterAt(current);
      if(active!==displayed) {
        root.dataset.active=String(active);
        steps.forEach((step,i)=> i===active ? step.setAttribute('aria-current','step') : step.removeAttribute('aria-current'));
        labels.forEach(label=>{label.textContent=String(active+1).padStart(2,'0');});
        if(compact.matches)revealInRail(steps[active]);
        displayed=active;
      }
      if(previousPanelTime!==current){
        root.style.setProperty('--film-progress',current/end);
        panels.forEach((panel,i)=>{
          const weight=titleWeight(current,i).toFixed(3);
          if(weight===panelWeights[i])return;
          panelWeights[i]=weight;
          panel.style.setProperty('--weight',weight);
          if(panel.inert!==(weight<.18))panel.inert=weight<.18;
        });
        previousPanelTime=current;
      }
      const index=event.current.selectedEvent;
      if(renderer && inView && !document.hidden && (!reduce.matches || current!==lastRendered || !lastDraw || index!==lastEvent)) {
        if(!reduce.matches && !profile?.config.probe && !profile?.config.freeze){
          const nextScale=budget.sample(interval);
          if(nextScale){
            scale=nextScale;
            const ratio=nativeRatio()*scale;
            renderer.setPixelRatio(ratio);
            composer.setPixelRatio(ratio);
          }
        }
        elapsed+=dt;
        const ambient=reduce.matches||profile?.config.freeze?0:elapsed;
        const t=reduce.matches?chapters[active].target:current;
        shotAt(t,shot);
        stage.venue.steer(t,ambient,dt,index,reduce.matches,shot);
        let framing=stageFraming(width,height,compact.matches,venueWeight(t));
        aim.copy(shot.aim);
        if(framing.lift){
          const portrait=portraitShot(t);
          const baselineAim=shot.aim.x+(2.35-shot.aim.x)*(1-range(t,4.12,4.72))+(3.15-shot.aim.x)*range(t,9.08,9.94);
          const baselineWeight=(1-range(t,.35,1.0))+range(t,9.0,9.8);
          const blend=Math.min(1,baselineWeight);
          aim.x=portrait.x+(baselineAim-portrait.x)*blend;
          framing={
            distance:portrait.distance+(framing.distance-portrait.distance)*blend,
            lift:portrait.lift+(framing.lift-portrait.lift)*blend,
            widen:portrait.widen+(framing.widen-portrait.widen)*blend,
          };
        }
        applyStageCamera(camera,shot.eye,aim,shot.fov,framing);
        camera.updateMatrixWorld();
        stage.animate(t,ambient,shot);
        if((shadowTime!==t || shadowAim.distanceToSquared(shot.aim)>.000009) && (!compact.matches || scale>.8 || now-lastShadow>32)){
          lastShadow=now;
          renderer.shadowMap.needsUpdate=true;
          shadowTime=t;
          shadowAim.copy(shot.aim);
        }
        profile?.begin();
        composer.render();
        profile?.end(now,workStart);
        isDirty ||= lastRendered!==current || index!==lastEvent;
        lastRendered=current;
        lastEvent=index;
        lastDraw=now;
      }
      if (hovering && isDirty && now>nextHover) {
          host.classList.toggle('can-inspect',!!pick(lastX,lastY));
          nextHover=now+90;
          isDirty=false;
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      compact.removeEventListener('change',syncLayout);
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerleave',leave);
      host.removeEventListener('click',click);
      bloom?.dispose();
      output?.dispose();
      composer?.dispose();
      stage?.dispose();
      profile?.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  },[]);

  return <div className="film-canvas" ref={mount} aria-hidden="true" />;
}
