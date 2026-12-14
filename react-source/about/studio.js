import {aboutPortraitShot, applyStageCamera, compactLayout, stageFraming} from '../responsive-stage.mjs';
import {adaptiveRenderScale} from '../render-scale.mjs';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {aboutChapters,aboutPose} from './story.mjs';
import {renderProfile} from '../render-profile.js';
import {batchRepeated} from '../batch-repeated.js';

export function mountStudio(host){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.24;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const profile=renderProfile(renderer);
 if(profile?.config.probe==='no-shadow')renderer.shadowMap.enabled=false;
 if(profile?.config.probe==='scaled')renderer.setPixelRatio(.8);
 const world=new T.Scene();
 world.background=new T.Color(0x151b36);
 world.fog=new T.FogExp2(0x151b36,.055);
 const room=new RoomEnvironment(), pmrem=new T.PMREMGenerator(renderer), environment=pmrem.fromScene(room,.05);
 world.environment=environment.texture;
 room.dispose(); pmrem.dispose();
 const camera=new T.PerspectiveCamera(42,1,.1,100);
 const lamp=new T.DirectionalLight(0xe7ebff,2.9);
 lamp.castShadow=true;
 lamp.shadow.mapSize.set(1024,1024);
 Object.assign(lamp.shadow.camera,{left:-5,right:5,top:5,bottom:-5,far:23});
 lamp.shadow.normalBias=.025;
 lamp.shadow.bias=-.0003;
 world.add(lamp,lamp.target,new T.HemisphereLight(0xbec7ff,0x2d2841,1.05));
 const purple=0xa79afa, ice=0x82deff, brass=0xebbf85;
 const steel=new T.MeshStandardMaterial({color:0xb8c4df,metalness:.68,roughness:.39});
 const graphite=new T.MeshStandardMaterial({color:0x303b5c,metalness:.45,roughness:.56});
 const paper=new T.MeshStandardMaterial({color:0xc1c8e8,roughness:.85});
 const dark=new T.MeshStandardMaterial({color:0x13192e,metalness:.24,roughness:.68});
 const signal=(color,intensity=1.25)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,roughness:.55});
 const cold=signal(ice), violet=signal(purple), gold=signal(brass,.55);
 const geometries=new Map();
 function block(parent,w,h,d,x,y,z,material,edge=.03){
   const key=[w,h,d,edge].join('/');
   if(!geometries.has(key))geometries.set(key,edge?new RoundedBoxGeometry(w,h,d,2,edge):new T.BoxGeometry(w,h,d));
   const mesh=new T.Mesh(geometries.get(key),material);
   mesh.position.set(x,y,z);
   mesh.castShadow=edge>0&&Math.max(w,h,d)>.46;
   mesh.receiveShadow=Math.max(w,d)>.24;
   parent.add(mesh);return mesh;
 }
 function label(parent,text,w,y,z){
   const canvas=document.createElement('canvas'); canvas.width=1024;canvas.height=190;
   const c=canvas.getContext('2d'); c.fillStyle='#d8dfff';c.textAlign='center';c.textBaseline='middle';c.font='600 58px monospace';
   c.fillText(text,512,95,985);
   const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace;
   const mesh=new T.Mesh(new T.PlaneGeometry(w,w*.185),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
   mesh.position.set(0,y,z);parent.add(mesh);return mesh;
 }
 function link(parent,points,material,r=.024){
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
   const mesh=new T.Mesh(new T.TubeGeometry(curve,Math.max(15,points.length*9),r,6,false),material);
   parent.add(mesh);return curve;
 }
 block(world,44,.15,83,0,-.16,-23,graphite,0);
 const grid=new T.GridHelper(64,64,0x616698,0x353f67);
 grid.position.set(0,-.08,-22);grid.material.transparent=true;grid.material.opacity=.46;world.add(grid);
 const zValues=[0,-9.8,-19.6,-29.4,-39.2];
 const benches=zValues.map((z,i)=>{
   const g=new T.Group();g.position.set(3.05,0,z);g.rotation.y=.18-i*.055;world.add(g);
   block(g,4.6,.29,2.72,0,.16,0,dark,.08);
   block(g,4.38,.073,2.53,0,.341,0,steel,.028);
   block(g,4.02,.044,2.26,0,.393,0,graphite,.023);
   block(g,4.2,.019,.024,0,.415,1.19,i%2? violet:cold,.004);
   for(const side of [-1,1]) block(g,.12,3.65,.15,side*2.1,1.87,-1.28,steel,.02);
   block(g,4.4,.12,.16,0,3.63,-1.28,steel);
   block(g,3.86,.04,.045,0,3.54,-1.26,i%2? violet:cold,.008);
   const glow=new T.PointLight(i%2?purple:ice,4.1,6.7,2);glow.position.set(.1,2.9,1);g.add(glow);
   block(g,3.44,.41,.061,0,3.27,-1.23,dark,.022);
   label(g,['FIELD NOTES','CAMPUS / UGM','WORKBENCH','CREDENTIAL ARCHIVE','PRODUCTION DESK'][i],3.07,3.28,-1.19);
   return g;
 });
 // Perkenalan: open field notebook beside an S01 module and optical lens.
 const notes=benches[0];
 for(const side of [-1,1]){
   const page=block(notes,1.27,.07,1.41,side*.62,.56,.02,paper,.035);
   page.rotation.z=-side*.11;
   for(let i=0;i<9;i++) block(notes,.80,.007,.012,side*.63,.611,-.50+i*.109,graphite,0);
 }
 block(notes,.049,.07,1.41,0,.60,.02,violet,.01);
 block(notes,.68,.16,.59,1.51,.57,-.38,dark);
 for(let i=0;i<7;i++)block(notes,.049,.027,.083,1.26+i*.08,.586,-.035,gold,.008);
 // Pendidikan: campus massing model, paths, lecture blocks and shared courtyard.
 const campus=benches[1];
 for(const [i,x,z,h] of [[0,-1.30,-.47,.86],[1,-.30,-.51,1.15],[2,.73,-.49,.75],[3,1.45,.40,.57]]){
   block(campus,.79,h,.55,x,.42+h*.5,z,i===1?steel:paper);
   for(let k=0;k<4;k++)for(let j=0;j<3;j++)
     block(campus,.065,.04,.017,x-.26+k*.155,.53+j*h*.20,z+.285,dark,.005);
   block(campus,.91,.063,.67,x,.44+h,z,graphite,.019);
 }
 link(campus,[[-1.55,.447,.77],[-.55,.447,.45],[.12,.447,.27],[1.58,.447,.74]],cold,.016);
 for(let k=0;k<7;k++)block(campus,.09,.08,.09,-1.49+k*.45,.47,.99,violet,.02);
 // Keahlian: hardware rack and route diagram.
 const rack=benches[2];
 for(const x of [-1.56,.46])block(rack,.082,2.18,.11,x,1.5,-.71,steel);
 for(let row=0;row<5;row++){
   const y=.69+row*.33;
   block(rack,2.03,.26,.61,-.55,y,-.61,steel);
   block(rack,1.84,.178,.034,-.55,y,-.291,dark);
   for(let i=0;i<8;i++)block(rack,.108,.063,.028,-1.25+i*.19,y,-.268,i%3===0?cold:graphite,.009);
 }
 for(let i=0;i<3;i++)link(rack,[[.16-i*.14,.99,-.24],[.22-i*.14,.72,.47],[1.24,.47,.79-i*.23]],i%2?violet:cold);
 block(rack,1.16,.21,.52,1.17,.52,.49,graphite);
 // Credentials: upright archive with acrylic-like coloured edges.
 const archive=benches[3];
 for(let i=0;i<6;i++){
   const x=-1.37+i*.56, z=-.69+(i%2)*.31;
   const plate=block(archive,.48,1.42+(i%2)*.31,.105,x,1.16+(i%2)*.16,z,i%2?graphite:steel);
   plate.rotation.y=-.16+i*.05;
   block(archive,.32,.031,.021,x,1.49,z+.061,i%2?cold:violet,.004);
   for(let j=0;j<5;j++)block(archive,.27-j*.022,.017,.013,x,1.28-j*.095,z+.061,dark,.004);
 }
 // Perjalanan: stage cue desk and compact line of lighting.
 const stage=benches[4];
 block(stage,3.13,.13,1.03,0,.91,.38,dark);
 for(const x of [-1.31,1.31])block(stage,.12,.54,.51,x,.63,.36,steel);
 for(let i=0;i<11;i++){
   block(stage,.079,.034,.18,(i-5)*.22,1.0,.40+(i%3)*.09,steel,.01);
   block(stage,.08,.025,.055,(i-5)*.22,1.0,.73,i%3?violet:gold,.009);
 }
 block(stage,3.28,1.48,.11,0,1.80,-.97,dark);
 for(let i=0;i<17;i++)block(stage,.13,.13,.028,((i*7)%17-8)*.162,1.35+(i%5)*.195,-.90,[cold,violet,gold][i%3],.012);
 const route=link(world,[[3,.06,2],[1.2,.05,-3],[1.2,.05,-9.8],[.63,.05,-15.4],[1.14,.05,-22.2],[1.1,.05,-31.2],[2.84,.05,-40.3]],cold,.021);
 const packet=new T.Mesh(new T.SphereGeometry(.079,12,8),cold);world.add(packet);
 batchRepeated(world,{min:3});
 host.append(renderer.domElement);
 host.dataset.webgl='ready';
 let frame=0, last=performance.now(), time=0, shadowTime=-1;
 const compact=matchMedia(compactLayout);
 let budget=adaptiveRenderScale(compact.matches), scale=1, lastDraw=-Infinity;
 const aim=new T.Vector3(),eye=new T.Vector3();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const anchors=aboutChapters.map(({id})=>document.getElementById(id));
 function resize(){
   lastDraw=-Infinity;
   renderer.setSize(host.clientWidth,host.clientHeight,false);
   camera.aspect=host.clientWidth/Math.max(1,host.clientHeight); camera.updateProjectionMatrix();
 }
 function syncLayout(){
   scale=1;budget=adaptiveRenderScale(compact.matches);
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));resize();lastDraw=-Infinity;
 }
 compact.addEventListener('change',syncLayout);
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function draw(now){
   const workStart=profile?performance.now():0;
   const y=scrollY;
   let i=0;while(i<anchors.length-2&&anchors[i+1].offsetTop<y)i++;
   const target=i+Math.min(1,Math.max(0,(y-anchors[i].offsetTop)/(anchors[i+1].offsetTop-anchors[i].offsetTop)));
   const interval=now-last;
   const dt=Math.min(.06,interval/1000);last=now;
   const activeIndex=anchors.findLastIndex(node=>node.offsetTop<=y+innerHeight*.46);
   const delta=target-time;
   time=reduced.matches?Math.max(0,activeIndex):Math.abs(delta)>1.7||Math.abs(delta)<.0001?target:time+delta*(1-Math.exp(-dt*10));
   const p=aboutPose(time);
   let framing=stageFraming(host.clientWidth,host.clientHeight,compact.matches);
   aim.fromArray(p.aim);
   if(framing.lift){
     framing=aboutPortraitShot(time);
     aim.x=framing.x;
   }
   applyStageCamera(camera,eye.fromArray(p.eye),aim,p.fov,framing);
   lamp.position.set(1,7,p.aim[2]+4);lamp.target.position.set(3,0,p.aim[2]);
   packet.position.copy(route.getPointAt((time*.18+(reduced.matches||profile?.config.freeze?0:now*.000085))%1));
   if(!document.hidden && (!reduced.matches || shadowTime!==time || lastDraw===-Infinity)){
     if(compact.matches && !reduced.matches && !profile?.config.probe && !profile?.config.freeze){
       const next=budget.sample(interval);
       if(next){scale=next;renderer.setPixelRatio(Math.min(devicePixelRatio,1.25)*scale);}
     }
     lastDraw=now;
     renderer.shadowMap.needsUpdate ||= shadowTime!==time;
     shadowTime=time;
     profile?.begin();renderer.render(world,camera);profile?.end(now,workStart);
   }
   frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 return ()=>{
   cancelAnimationFrame(frame);observer.disconnect();compact.removeEventListener('change',syncLayout);
   const shapes=new Set(),materials=new Set();
   world.traverse(n=>{if(n.isInstancedMesh)n.dispose();if(n.geometry)shapes.add(n.geometry);if(n.material)materials.add(n.material);});
   for(const shape of shapes)shape.dispose();
   for(const m of materials){m.map?.dispose();m.dispose();}
   environment.dispose();profile?.dispose();renderer.dispose();renderer.domElement.remove();
 };
}

