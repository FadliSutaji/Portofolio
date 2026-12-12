import * as T from 'three';
import {batchRepeated} from './batch-repeated.js';
import {events,featuredEvent} from './event-data.mjs';
import {range,venueWeight} from './story.mjs';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);

export function createEventVenue({world,group,box,rod,label,glow,mat}) {
  const house=group(world,3.1,0,-38.7);
  const sets=events.map(()=>group(house,0,0,0));
  const moving=new Set(),keep=new Set();
  const accents=events.map(e=>new T.MeshStandardMaterial({
    color:e.accent,emissive:e.accent,emissiveIntensity:1.7,roughness:.46
  }));
  const cyan=new T.MeshStandardMaterial({color:0xaadcf1,emissive:0x86beff,emissiveIntensity:.62,roughness:.48});
  const red=new T.MeshStandardMaterial({color:0x501f46,roughness:.95});
  const carpet=new T.MeshStandardMaterial({color:0x2a1830,roughness:1});
  const screen=new T.MeshStandardMaterial({color:0x13152e,metalness:.24,roughness:.48});
  const deck=new T.MeshStandardMaterial({color:0x303753,metalness:.45,roughness:.72});
  const aluminum=new T.MeshStandardMaterial({color:0x8594b0,metalness:.78,roughness:.44});
  const dimensions=[8.7,.21,5.9];
  box(house,...dimensions,.0,.08,-.4,deck,.075);
  box(house,8.85,.052,5.93,0,.211,-.4,mat.graphite,.045);
  for(const sign of [-1,1]) box(house,.06,.025,5.7,sign*4.24,.245,-.42,cyan,.014);

  function strut(parent,a,b,r,material=aluminum) {
    const d=new T.Vector3().subVectors(b,a);
    const mid=a.clone().add(b).multiplyScalar(.5);
    const bar=rod(parent,r,d.length(),mid.x,mid.y,mid.z,material,6);
    bar.quaternion.setFromUnitVectors(up,d.normalize());
    return bar;
  }
  function lattice(parent,start,end,span=.19) {
    const endA=start.clone(), endB=end.clone();
    const d=endB.clone().sub(endA);
    const across=(Math.abs(d.y)>0.01?v(span,0,0):v(0,span,0));
    strut(parent,endA.clone().sub(across),endB.clone().sub(across),.035);
    strut(parent,endA.clone().add(across),endB.clone().add(across),.035);
    const length=Math.max(3,Math.round(d.length()*2.25));
    for(let j=0;j<length;j++) {
      const sign=(j%2===0?1:-1);
      strut(parent,endA.clone().addScaledVector(d,j/length).addScaledVector(across,sign),
        endA.clone().addScaledVector(d,(j+1)/length).addScaledVector(across,-sign),.021);
    }
  }
  const rig=group(house,0,0,-2.43);
  lattice(rig,v(-4.2,.22,0),v(-4.2,4.65,0));
  lattice(rig,v(4.2,.22,0),v(4.2,4.65,0));
  lattice(rig,v(-4.2,4.42,0),v(4.2,4.42,0),.22);
  for(const x of [-4.2,4.2]) {
    box(rig,.94,.14,.74,x,.29,0,mat.graphite,.035);
  }
  const rigLight=new T.MeshStandardMaterial({color:0xc9c7ff,emissive:0x8d7fff,emissiveIntensity:2,roughness:.3});
  const haze=new T.MeshBasicMaterial({
    color:0x9c90ff,transparent:true,opacity:.07,depthWrite:false,
    side:T.DoubleSide,blending:T.AdditiveBlending
  });
  const beams=[];
  for(let i=0;i<5;i++) {
    const x=(i-2)*1.42;
    const movingHead=group(rig,x,4.12,.04);
    box(movingHead,.33,.26,.33,0,.05,0,mat.black,.035);
    const lens=rod(movingHead,.12,.13,0,-.115,0,rigLight,14);
    lens.rotation.z=.16;
    const beam=new T.Mesh(new T.CylinderGeometry(.072,.52,3.85,18,1,true),haze);
    beam.position.y=-2.01;
    movingHead.add(beam);
    beams.push(movingHead);
    moving.add(movingHead);
  }

  function screenPanel(parent,x,y,z,w,h,accent) {
    box(parent,w,h,.12,x,y,z,mat.graphite,.05);
    box(parent,w-.07,h-.07,.025,x,y,z+.072,screen,.015);
    for(let i=0;i<4;i++) box(parent,w-.21,.011,.01,x,y-h*.32+i*h*.19,z+.092,accent,0);
  }
  function roadCase(parent,x,y,z,w=.88) {
    box(parent,w,.56,.62,x,y,z,mat.graphite,.055);
    for(const side of [-1,1]) {
      box(parent,.034,.50,.63,x+side*w*.43,y,z,aluminum,.012);
      box(parent,.12,.077,.018,x+side*w*.27,y+.14,z+.319,mat.edge,.008);
    }
    box(parent,.18,.061,.033,x,y,z+.33,mat.black,.016);
    return box(parent,w,.037,.63,x,y+.3,z,aluminum,.016);
  }
  function console(parent,x,y,z,w=2.15) {
    box(parent,w,.12,.67,x,y,z,mat.graphite,.046);
    for(const s of [-1,1]) box(parent,.095,y-.23,.54,x+s*w*.42,y*.5+.11,z,aluminum,.026);
    const desk=group(parent,x,y+.08,z);
    desk.rotation.x=-.075;
    for(let i=0;i<12;i++) {
      const pos=(i-5.5)*w*.064;
      box(desk,.016,.015,.33,pos,0,.125,mat.black,.003);
      box(desk,.061,.034,.062,pos,.02,.05+(i%4)*.055,i%3?mat.edge:cyan,.008);
      box(desk,.021,.015,.034,pos,.018,-.172,i%4?cyan:mat.amber,0);
    }
    screenPanel(desk,.5,.19,-.25,.69,.31,cyan);
    return desk;
  }
  function speaker(parent,x,y,z,h=1.5) {
    box(parent,.57,h,.51,x,y,z,mat.black,.052);
    box(parent,.5,h-.11,.026,x,y,z+.266,deck,.02);
    for(let i=0;i<4;i++) {
      const grill=rod(parent,.145,.019,x,y+(i-1.5)*h*.2,z+.288,mat.black,14);
      grill.rotation.x=Math.PI/2;
    }
  }
  function wallName(parent,copy,x,y,z,w) {
    return label(parent,copy,x,y,z,w,'#e2e9ff');
  }

  const animations=sets.map(()=>()=>{});
  // UGMFC: ceremonial runway and podium.
  {
    const s=sets[0], a=accents[0];
    box(s,6.5,.43,2.42,0,.44,-.78,carpet,.04);
    box(s,1.9,.16,4.6,0,.30,1.37,carpet,.034);
    for(let i=0;i<4;i++)box(s,1.81,.015,.024,0,.39,.4+i*.65,mat.ceramic,.004);
    for(const x of [-1,1]) {
      box(s,.031,.02,4.53,x*.94,.388,1.37,a,.009);
      for(let j=0;j<4;j++) rod(s,.048,.78,x*1.3,.65,.02+j*.96,mat.edge,12);
    }
    const lectern=group(s,0,.66,-.22);
    box(lectern,.66,1.16,.58,0,.58,0,mat.graphite,.044);
    box(lectern,.78,.058,.65,0,1.22,0,mat.edge,.022);
    box(lectern,.38,.45,.015,0,.69,.304,a,.022);
    for(const side of [-1,1]){
      box(s,.45,.79,.44,side*2.65,1.02,-.73,aluminum,.048);
      box(s,.55,.06,.54,side*2.65,1.44,-.73,a,.018);
    }
    strut(lectern,v(.14,1.24,.12),v(.05,1.57,-.04),.021,mat.black);
    screenPanel(s,0,2.12,-1.77,5.35,2.17,a);
    wallName(s,'OPENING / CLOSING',0,2.52,-1.68,3.65);
  }
  // TED: logistics bay as a high three-quarter shot.
  {
    const s=sets[1], a=accents[1];
    for(const x of [-2.65,2.65]) {
      for(let i=0;i<3;i++) {
        box(s,.07,2.58,.08,x+(i-1)*.86,1.50,-1.83,mat.edge,.013);
        box(s,.07,2.58,.08,x+(i-1)*.86,1.50,-.94,mat.edge,.013);
      }
      for(let i=0;i<3;i++) {
        const level=.57+i*.78;
        box(s,2.08,.065,1.08,x,level,-1.35,aluminum,.016);
        roadCase(s,x-.46,level+.32,-1.36,.78);
        roadCase(s,x+.46,level+.32,-1.36,.78);
      }
    }
    const cart=group(s,0,.37,1.12);
    moving.add(cart);
    box(cart,1.7,.11,1.16,0,.12,0,mat.edge,.032);
    for(const x of [-.61,.61]) for(const z of [-.4,.4]) {
      const wheel=rod(cart,.15,.096,x,-.05,z,mat.black,16);
      wheel.rotation.z=Math.PI/2;
    }
    roadCase(cart,0,.49,0,1.14);
    roadCase(cart,0,1.10,0,.79);
    for(let i=0;i<4;i++){
      box(s,1.12,.072,.72,-2.54,.28+i*.084,1.20,mat.graphite,.02);
    }

    for(let i=0;i<8;i++) {
      box(s,.46,.012,.071,-1.33,.249,-1.52+i*.50,a,.004).rotation.y=.71;
      box(s,.46,.012,.071,1.33,.249,-1.52+i*.50,a,.004).rotation.y=-.71;
    }
    wallName(s,'LOADING / EQUIPMENT',0,3.32,-2.10,3.56);
    animations[1]=t=>{cart.position.z=1.12+Math.sin(t*.35)*.22;};
  }
  // Creative installation: suspended tilted frames form a walk-through tunnel.
  {
    const s=sets[2], a=accents[2], frames=[];
    for(let i=0;i<6;i++){
      const frame=group(s,(i%2?.12:-.12),1.85,-2+i*.69);
      moving.add(frame);
      const width=4.25-i*.22, height=3.25-i*.14;
      const border=.077;
      for(const x of [-width*.5,width*.5]) box(frame,border,height,border,x,0,0,a,.017);
      for(const y of [-height*.5,height*.5]) box(frame,width,border,border,0,y,0,a,.017);
      frames.push(frame);
    }
    for(let i=0;i<9;i++){
      const nx=Math.sin(i*2.41)*2.84;
      const tile=box(s,.26+(i%3)*.13,.31+(i%2)*.18,.095,nx,.92+(i%5)*.44,-1.6+i*.42,i%2?a:mat.ceramic,.025);
      tile.rotation.z=i*.38;
    }
    wallName(s,'CREATIVE / INSTALLATION',.04,3.31,-1.98,4.00);
    for(let i=0;i<7;i++)box(s,2.8,.021,.032,0,.267,-1.8+i*.56,i%2?a:mat.violet,.005);
    animations[2]=t=>frames.forEach((frame,i)=>{frame.rotation.z=Math.sin(t*.5+i*.62)*.068+(i%2?.15:-.12);});
  }
  // Expo: paired booth partitions, desks and wayfinding.
  {
    const s=sets[3], a=accents[3];
    for(const side of [-1,1]) for(let row=0;row<2;row++) {
      const x=side*2.42,z=-1.58+row*2.11;
      box(s,2.07,.075,1.58,x,.28,z,aluminum,.024);
      box(s,2.2,2.18,.073,x,1.38,z-.72,mat.aluminium,.022);
      box(s,2.12,.29,.062,x,2.33,z-.66,a,.025);
      box(s,1.38,.69,.41,x,.72,z+.40,mat.graphite,.048);
      screenPanel(s,x,1.55,z-.61,1.04,.49,cyan);
      wallName(s,'EXPO 0'+(row+1),x,2.34,z-.60,1.19);
      for(const sign of [-1,1])box(s,.04,1.63,.47,x+sign*1.01,1.12,z-.5,aluminum,.012);
    }
    console(s,0,.96,-1.88,1.65);
    for(let i=0;i<8;i++) box(s,.21,.02,.24,0,.265,-1.20+i*.39,a,.008);
  }
  // ICD June: intact silhouette assembles from separate puzzle pieces.
  {
    const s=sets[4], a=accents[4], pieces=[];
    box(s,5.98,.38,3.54,0,.43,-.47,mat.graphite,.05);
    box(s,4.3,2.66,.18,0,1.98,-1.58,screen,.046);
    for(let i=0;i<4;i++){
      const px=i%2? .78:-.78,py=i>1?2.58:1.40;
      const piece=group(s,px,py,-1.42);
      moving.add(piece);
      const tone=[a,mat.violet,mat.ice,mat.ceramic][i];
      box(piece,1.45,1.10,.16,0,0,0,tone,.043);
      const knob=rod(piece,.21,.17,0,.54,0,tone,20);
      knob.rotation.x=Math.PI/2;
      box(piece,.075,.55,.014,.37,-.10,.089,mat.graphite,.018);
      pieces.push({piece,px,py});
    }
    wallName(s,'JUNE / SYMBOLIC INSTALLATION',.1,.79,-1.39,3.75);
    for(const side of [-1,1]) {
      box(s,.33,2.46,.11,side*2.54,1.64,-1.43,mat.aluminium,.038);
      box(s,.05,2.18,.015,side*2.54,1.66,-1.36,a,.007);
    }
    animations[4]=(t,visible)=>pieces.forEach(({piece,px,py},i)=>{
      piece.position.set(px*(1+.18*(1-visible)),py+(1-visible)*(.28-i*.12),-1.42+Math.sin(t*.65+i)*.044);
    });
  }
  // Featured ICD: LED wall, Pixel Pathways pattern, FOH console, cue heads.
  {
    const s=sets[5], a=accents[5], pixels=[];
    box(s,7.15,.42,3.32,0,.43,-.66,mat.graphite,.06);
    box(s,6.83,.049,3.13,0,.665,-.64,aluminum,.035);
    box(s,6.68,2.80,.19,0,2.22,-1.72,screen,.055);
    for(let i=0;i<6;i++)box(s,6.44,.012,.015,0,1.02+i*.43,-1.61,deck,.004);
    const pixelColors=[a,mat.ice,mat.amber,mat.violet,cyan];
    for(let y=0;y<7;y++) for(let x=0;x<18;x++){
      const surround=x<5||x>12||y<2||y>4;
      const patterned=(x*5+y*3)%11<4;
      if(!surround || !patterned) continue;
      const pixel=box(s,.248,.245,.026,(x-8.5)*.348,1.13+y*.345,-1.605,pixelColors[(x+y*3)%5],.012);
      pixels.push(pixel);
      keep.add(pixel);
    }
    wallName(s,'PIXEL PATHWAYS',.19,2.24,-1.596,3.6);
    for(const side of [-1,1]){
      speaker(s,side*3.70,1.36,-1.06,1.67);
      box(s,.92,.31,.65,side*3.48,.82,.02,mat.black,.05);
      box(s,.84,.032,.026,side*3.48,.96,.357,cyan,.005);
    }
    console(s,-1.56,1.00,1.35,2.18);
    for(let i=0;i<4;i++) {
      const prop=box(s,.42,.38,.40,-1.28+i*.68,.89,-.01,pixelColors[i],.052);
      prop.rotation.y=.24*i-.4;
    }
    animations[5]=t=>pixels.forEach((pixel,i)=>{pixel.scale.setScalar(.78+.22*(.5+.5*Math.sin(t*2.5-i*.62)));});
  }
  // Concert: wide stage, line arrays, audience lane and modular barricades.
  {
    const s=sets[6], a=accents[6], bars=[];
    box(s,7.35,.52,2.41,0,.47,-1.05,deck,.055);
    screenPanel(s,0,2.11,-1.98,4.82,2.32,a);
    for(let i=0;i<9;i++){
      const bar=box(s,.15,1.63,.029,(i-4)*.42,2.15,-1.886,i%3?a:mat.ice,.019);
      bars.push(bar);keep.add(bar);
    }
    for(const side of [-1,1]) {
      speaker(s,side*3.51,2.60,-1.32,2.25);
      for(let row=0;row<5;row++)box(s,.62,.039,.54,side*3.51,1.82+row*.38,-1.32,aluminum,.014);
      speaker(s,side*2.73,.91,-.47,.76);
      for(let i=0;i<6;i++) {
        const z=-.08+i*.72;
        rod(s,.045,.92,side*1.97,.72,z,mat.edge,10);
        box(s,.048,.044,.70,side*1.97,1.09,z+.32,aluminum,.011);
        box(s,.140,.019,.25,side*1.44,.25,z,a,.003);
      }
    }
    wallName(s,'AUDIENCE ACCESS',0,.665,-1.97,2.92);
    animations[6]=t=>bars.forEach((bar,i)=>{bar.scale.y=.45+.55*(.5+.5*Math.sin(t*2.8+i*.83));});
  }

  const markers=[];
  const markerRail=group(house,.74,1.15,1.72);
  for(const x of [-1.49,1.49]){
    box(markerRail,.09,.88,.15,x,-.46,0,aluminum,.018);
    box(markerRail,.46,.08,.39,x,-.88,0,mat.graphite,.026);
  }
  box(markerRail,3.47,.22,.51,0,.05,0,mat.graphite,.05);
  for(const [i,event] of events.entries()) {
    const x=(i-3)*.435;
    const lamp=box(markerRail,.28,.082,.27,x,.185,0,accents[i],.034);
    lamp.userData.target=event.id;
    markers.push(lamp);
  }
  const legend=wallName(markerRail,'CHOOSE EVENT / 01—07',0,.01,.267,2.60);
  legend.renderOrder=1;

  const weights=events.map((_,i)=>Number(i===featuredEvent));
  const eye=v(...events[featuredEvent].eye),aim=v(...events[featuredEvent].aim);
  const sky=new T.Color(events[featuredEvent].sky), tint=new T.Color(events[featuredEvent].accent);
  const defaultTint=new T.Color(events[featuredEvent].accent);
  const targetColor=new T.Color();
  let fov=events[featuredEvent].fov;
  function steer(t,ambient,dt,index,reduced,shot) {
    const preset=events[index], progress=venueWeight(t);
    const amount=reduced ? 1 : 1-Math.exp(-dt*6.6);
    eye.lerp(v(...preset.eye),amount);
    aim.lerp(v(...preset.aim),amount);
    fov=T.MathUtils.lerp(fov,preset.fov,amount);
    sky.lerp(targetColor.setHex(preset.sky),amount);
    tint.lerp(targetColor.setHex(preset.accent),amount);
    shot.eye.lerp(eye,progress);
    shot.aim.lerp(aim,progress);
    shot.sky.lerp(sky,progress*.88);
    shot.fov=T.MathUtils.lerp(shot.fov,fov,progress);
    rigLight.emissive.copy(defaultTint).lerp(tint,progress);
    haze.color.copy(rigLight.emissive);
    haze.opacity=.045+.034*progress;
    const revealing=range(t,7.2,7.89);
    for (const [i,set] of sets.entries()) {
      weights[i]=T.MathUtils.lerp(weights[i],Number(i===index),amount);
      const weight=T.MathUtils.lerp(Number(i===featuredEvent),weights[i],progress);
      set.visible=weight>.004;
      if(set.visible){
        set.position.y=(1-weight)*-1.3;
        set.scale.set(1,Math.max(.04,weight),1);
        animations[i](ambient,weight);
      }
      markers[i].position.y=.183+weight*.06;
      markers[i].scale.y=.68+.6*weight;
    }
    for(const [i,beam] of beams.entries()) {
      beam.rotation.z=Math.sin(ambient*.43+i*.9)*.26+(i-2)*.087;
      beam.rotation.x=.19+revealing*.16;
    }
  }
  batchRepeated(house,{moving,keep,min:3});
  return {house,markers,steer};
}

