import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { range } from './film-timeline.js';
import { createEventVenue } from './event-venue.js';
import {batchRepeated} from './batch-repeated.js';

const metal = (color, roughness=.32, metalness=.65) => new T.MeshStandardMaterial({color,roughness,metalness});
const light = (color, strength=2) => new T.MeshStandardMaterial({color, emissive:color, emissiveIntensity:strength,roughness:.35});
const mat = {
  aluminium:metal(0xc4cbe3,.34,.73), edge:metal(0xe3e9fd,.22,.83), graphite:metal(0x272e4a,.38,.69),
  black:metal(0x10121b,.65,.22), pcb:metal(0x36307a,.43,.27), ceramic:metal(0x9e91d9,.35,.42),
  gold:metal(0xffbd6b,.29,.83), screws:metal(0x9a9fb7,.25,.83), floor:metal(0x222740,.75,.23),
  violet:light(0x8b71ff,2.4), ice:light(0x69dbff,2.6), white:light(0xe5e9ff,1.3), amber:light(0xffb669,1.8)
};

export function buildWorld(renderer) {
  const world = new T.Scene();
  world.fog = new T.FogExp2(0x191a2b,.036);
  world.background = new T.Color(0x191a2b);
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(env, .055);
  world.environment = reflections.texture;
  world.environmentIntensity = .56;
  env.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xe0e6ff,3.2);
  const rim = new T.DirectionalLight(0x8e79ff,2.2);
  const fill = new T.HemisphereLight(0xb7c8ff,0x252336,1.02);
  key.position.set(1,9,6);
  rim.position.set(-7,5,-5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.camera.far = 25;
  key.shadow.bias = -.00035;
  key.shadow.normalBias = .025;
  world.add(key,key.target,rim,fill);

  const geometry = new Map();
  function box(parent, w,h,d, x,y,z, material, bevel=.025) {
    const id = [w,h,d,bevel].join('/');
    if (!geometry.has(id)) {
      geometry.set(id, bevel ? new RoundedBoxGeometry(w,h,d,2,bevel) : new T.BoxGeometry(w,h,d));
    }
    const mesh = new T.Mesh(geometry.get(id),material);
    mesh.position.set(x,y,z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function group(parent,x,y,z) {
    const node = new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  function rod(parent,r,h,x,y,z,material,n=16) {
    const id = 'cylinder/'+[r,h,n].join('/');
    if(!geometry.has(id)) geometry.set(id,new T.CylinderGeometry(r,r,h,n));
    const mesh = new T.Mesh(geometry.get(id),material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function label(parent, text, x,y,z, width, color='#dfe7fc') {
    const canvas = document.createElement('canvas');
    canvas.width=512; canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.font='600 54px monospace';
    ctx.fillStyle=color;
    ctx.textBaseline='middle';
    ctx.fillText(text,6,47,500);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,width*96/512),new T.MeshBasicMaterial({
      map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function run(points, radius, material, parent=world) {
    const vectors=points.map(p=>new T.Vector3(...p));
    const curve=new T.CatmullRomCurve3(vectors,false,'centripetal');
    const mesh=new T.Mesh(new T.TubeGeometry(curve,Math.max(24,vectors.length*10),radius,6,false),material);
    parent.add(mesh);
    return curve;
  }
  function screw(parent,x,y,z,orientation='top') {
    const g=group(parent,x,y,z);
    if (orientation==='front') g.rotation.x=Math.PI/2;
    rod(g,.042,.019,0,0,0,mat.screws,12);
    box(g,.043,.0015,.008,0,.0105,0,mat.black,0).rotation.y=.68;
  }
  function gradientTexture() {
    const c=document.createElement('canvas');
    c.width=c.height=128;
    const ctx=c.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,'rgba(255,255,255,0.92)');
    gradient.addColorStop(.22,'rgba(255,255,255,0.52)');
    gradient.addColorStop(.65,'rgba(255,255,255,0.09)');
    gradient.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,128,128);
    return new T.CanvasTexture(c);
  }
  const halo = gradientTexture();
  function glow(parent,x,y,z,size,color,opacity=.65) {
    const sprite=new T.Sprite(new T.SpriteMaterial({
      map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
    }));
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    return sprite;
  }
  function contact(x,z,w,d) {
    const shadow = new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
      map:halo,color:0x02040e,opacity:.85,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3
    }));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.set(x,-.068,z);
    world.add(shadow);
  }
  const brushed = document.createElement('canvas');
  brushed.width=128; brushed.height=64;
  const brush=brushed.getContext('2d');
  for(let y=0;y<64;y++) {
    const value=191 + Math.round(Math.sin(y*89.31)*13);
    brush.fillStyle='rgb('+[value,value,value].join(',')+')';
    brush.fillRect(0,y,128,1);
  }
  const brushing=new T.CanvasTexture(brushed);
  brushing.wrapS=brushing.wrapT=T.RepeatWrapping;
  brushing.repeat.set(2,4);
  mat.aluminium.roughnessMap=brushing;
  mat.aluminium.bumpMap=brushing;
  mat.aluminium.bumpScale=.011;
  const aggregate = document.createElement('canvas');
  aggregate.width=aggregate.height=256;
  const grit=aggregate.getContext('2d');
  const pixels=grit.createImageData(256,256);
  let seed=83;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=213+(seed>>>27);
    pixels.data[i]=value;pixels.data[i+1]=value;pixels.data[i+2]=value;pixels.data[i+3]=255;
  }
  grit.putImageData(pixels,0,0);
  const grain = new T.CanvasTexture(aggregate);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(85,115);grain.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  mat.floor.roughnessMap=grain;
  mat.floor.bumpMap=grain;
  mat.floor.bumpScale=.022;

  const floor = box(world,85,.15,115,0,-.15,-34,mat.floor,0);
  floor.receiveShadow=true;
  const pools=[
    { at:[3.1,.31,.65], color:0x8073ff, intensity:3.8, radius:5.8 },
    { at:[-2.2,1,-12.35], color:0x85a7ff, intensity:4.1, radius:5.1 },
    { at:[3.1,1.2,-26.43], color:0x547eea, intensity:4.8, radius:5.7 },
    { at:[3.2,.6,-46.32], color:0x7166ff, intensity:4.8, radius:5.4 },
  ];
  for (const pool of pools) {
    const lamp=new T.PointLight(pool.color,pool.intensity,pool.radius,2);
    lamp.position.set(...pool.at);
    world.add(lamp);
  }
  const grid=new T.GridHelper(102,102,0x49567d,0x424d73);
  grid.position.set(0,-.073,-37);
  grid.material.transparent=true;
  grid.material.opacity=.26;
  world.add(grid);
  for(const x of [-8.5,8.5]) {
    for(let i=0;i<11;i++) {
      const z=4-i*5.15;
      box(world,.64,5.2,.76,x,2.5,z,mat.graphite,.055);
      box(world,.78,.12,.88,x,.13,z,mat.black,.032);
      const facing=x+(x<0?.326:-.326);
      box(world,.018,1.08,.055,facing,1.96,z+.035,i%3?mat.ceramic:mat.violet,.005);
      box(world,.47,.035,3.8,x+(x<0?.32:-.32),3.35,z-1.75,mat.graphite);
      box(world,.045,.035,3.2,x+(x<0?.08:-.08),3.31,z-1.75,mat.ceramic,0);
    }
  }
  // The space is a set of connected test lanes, with distinct fixtures at the rack
  // and compute stations so the camera can pick up structural parallax.
  for(const z of [-10.6,-19.3,-23.6,-32.0,-39.1]) {
    box(world,17.3,.18,.22,0,5.35,z,mat.graphite,.035);
    const lightColor=z<-22?mat.ice:mat.violet;
    for(const x of [-6.9,6.9]) {
      box(world,1.45,.025,.076,x,5.246,z,lightColor,.008);
      box(world,.026,.85,.024,x*1.23,3.71,z-.16,lightColor,.006);
    }
  }
  const targets = [];
  const pick = (mesh,id) => { mesh.userData.target=id;targets.push(mesh); return mesh; };

  // Atelier. The board stays on the bench as its enclosure separates vertically.
  const bench=group(world,2.35,0,.0);
  contact(2.35,0,9,6);
  box(bench,5.62,.27,3.62,0,.12,0,mat.graphite,.08).castShadow=true;
  box(bench,5.5,.055,3.49,0,.27,0,mat.aluminium,.022);
  box(bench,5.36,.04,3.38,0,.31,0,mat.black,.035);
  for (const x of [-2.48,2.48]) {
    box(bench,.33,.18,3.42,x,.34,0,mat.edge,.045);
    box(bench,.023,.025,2.94,x,.44,0,mat.violet,0);
  }
  const controller=group(bench,-.08,.58,.05);
  controller.rotation.y=-.12;
  pick(box(controller,3.7,.36,2.45,0,0,0,mat.aluminium,.087),'signal').castShadow=true;
  box(controller,3.58,.10,2.34,0,.20,0,mat.graphite,.035);
  box(controller,3.37,.035,2.11,0,.267,0,mat.pcb,.021);
  for(const x of [-1.48,1.47]) for(const z of [-.9,.9]) {
    rod(controller,.071,.13,x,.32,z,mat.gold);
    screw(controller,x,.397,z);
  }
  for(let i=0;i<12;i++) {
    const x=-1.4+i*.24;
    run([[x,.30,-.78],[x,.30,-.38+(i%4)*.05],[x*.68,.30,-.18],[x*.66,.30,.49]],.007, i%3===0?mat.ice:mat.gold,controller);
  }
  const chip=group(controller,-.25,.30,-.02);
  box(chip,1.20,.13,1.08,0,.064,0,mat.black,.024);
  box(chip,.86,.06,.76,0,.15,0,mat.ceramic,.035);
  const chipMark=label(chip,'ESP / 32',0,.185,.02,.70,'#212644');
  chipMark.rotation.x=-Math.PI/2;
  for(let i=0;i<14;i++) for(const side of [-1,1]) {
    box(chip,.031,.035,.154,(i-6.5)*.072,.028,side*.57,mat.gold,.006);
  }
  for(let i=0;i<5;i++) {
    const x=.64+(i%2)*.39, z=-.64+i*.29;
    rod(controller,.095,.17,x,.36,z,mat.graphite);
    rod(controller,.079,.006,x,.45,z,mat.edge);
  }
  for(let i=0;i<3;i++) {
    box(controller,.37,.25,.34,.65+i*.36,.375,.68,mat.black);
    box(controller,.26,.018,.17,.65+i*.36,.51,.68,i===1?mat.amber:mat.ice);
  }
  for(let i=0;i<9;i++) box(controller,.11,.075,.15,-1.34+i*.153,.305,.88,mat.gold,.007);
  const vias=new T.InstancedMesh(new T.CylinderGeometry(.013,.003,.003,9),mat.gold,72);
  const viaMatrix=new T.Matrix4();
  for(let i=0;i<72;i++) {
    const x=(i%24-11.5)*.126;
    const z=-.81+Math.floor(i/24)*.065;
    vias.setMatrixAt(i,viaMatrix.makeTranslation(x,.293,z));
  }
  controller.add(vias);
  for(const [labelText,x,z] of [['SENSOR INPUT',-.96,.943],['5V / GND',1.08,-.91],['RELAY',1.21,.89]]) {
    const silk=label(controller,labelText,x,.291,z,.62,'#bfb4f2');
    silk.rotation.x=-Math.PI/2;
  }
  for(let i=0;i<5;i++) {
    const x=-1.4+i*.46;
    box(controller,.33,.21,.082,x,.015,1.247,mat.edge,.017);
    box(controller,.27,.147,.090,x,.017,1.285,mat.black,.010);
    for(let p=0;p<4;p++) box(controller,.025,.016,.04,x-.08+p*.053,.068,1.329,mat.gold,.003);
  }
  for(let i=0;i<9;i++) box(controller,.078,.015,.008,.61+i*.115,.092,1.228,mat.ice,0);
  label(controller,'ATELIER / S01',.92,-.075,1.235,1.04);
  screw(controller,-1.67,.08,1.237,'front');
  screw(controller,1.67,.08,1.237,'front');
  const cover=group(controller,0,.79,-.83);
  const coverBase=pick(box(cover,3.70,.13,.89,0,0,0,mat.aluminium,.043),'signal');
  coverBase.castShadow=true;
  for(let i=0;i<28;i++) {
    box(cover,.055,.005,.42,-1.55+i*.115,.068,.03,mat.black,.008);
  }
  const coverMark=label(cover,'SUTAJI  •  S01',-.8,.075,-.28,1.72,'#191f36');
  coverMark.rotation.x=-Math.PI/2;
  const optics=group(bench,-1.87,.44,-1.01);
  box(optics,.57,.42,.49,0,.16,0,mat.graphite,.07);
  rod(optics,.17,.09,0,.21,.263,mat.edge).rotation.x=Math.PI/2;
  rod(optics,.125,.11,0,.21,.293,mat.black).rotation.x=Math.PI/2;
  rod(optics,.075,.12,0,.21,.301,mat.violet).rotation.x=Math.PI/2;
  run([[-1.88,.63,-.94],[-1.95,.55,-.52],[-1.8,.42,-.2],[-1.51,.43,-.28]],.028,mat.black,bench);

  // Network hardware. Individual cages have inset ports, pins, indicators and rails.
  function rack(x,z,scale,id) {
    const root=group(world,x,0,z);
    root.scale.setScalar(scale);
    contact(x,z,5*scale,4*scale);
    for(const side of [-1,1]) {
      box(root,.11,3.65,.12,side*1.36,1.86,.66,mat.edge,.023).castShadow=true;
      box(root,.12,3.65,.12,side*1.36,1.86,-.71,mat.graphite,.023);
      for(let n=0;n<36;n++) box(root,.038,.033,.005,side*1.36,.18+n*.092,.725,mat.black,.004);
    }
    box(root,2.92,.16,1.56,0,.12,0,mat.aluminium,.047);
    box(root,2.92,.12,1.56,0,3.69,0,mat.aluminium,.047);
    box(root,2.66,3.52,.10,0,1.88,-.7,mat.graphite);
    const modules=[];
    for(let j=0;j<5;j++) {
      const module=group(root,0,.57+j*.61,0);
      modules.push(module);
      pick(box(module,2.55,.44,1.40,0,0,0,mat.aluminium,.036),id).castShadow=true;
      box(module,2.36,.31,.048,0,0,.71,mat.graphite,.021);
      screw(module,-1.21,.12,.723,'front');
      screw(module,1.21,.12,.723,'front');
      const portCount=[4,8,6,8,3][j];
      for(let k=0;k<portCount;k++) {
        const px=-1.04+k*.195;
        box(module,.158,.135,.026,px,.006,.746,mat.edge,.009);
        box(module,.123,.102,.037,px,.008,.761,mat.black,.005);
        for(let p=0;p<3;p++) box(module,.013,.012,.017,px+(p-1)*.03,.05,.784,mat.gold,.002);
        box(module,.041,.014,.01,px-.041,.106,.763,(k+j)%4===1?mat.amber:mat.ice,.002);
      }
      if (j===0 || j===4) {
        for (let bay=0;bay<2;bay++) {
          box(module,.22,.15,.026,-.06+bay*.27,.005,.746,mat.edge,.01);
          box(module,.16,.095,.037,-.06+bay*.27,.005,.762,mat.black,.008);
        }
      }
      for(let k=0;k<7;k++) box(module,.026,.175,.012,.59+k*.066,-.005,.749,mat.black,.006);
      for(let k=0;k<9;k++) box(module,.008,.037,.072,1.274,.023,-.47+k*.109,mat.black,.003);
      label(module,['WAN A / WAN B','SWITCH FABRIC','ROUTER OS','BACKHAUL','MONITOR'][j],.70,-.114,.748,.50);
    }
    return {root,modules};
  }
  const network=rack(-1.76,-13.4,1.20,'network');
  const standby=rack(-5.0,-15.9,.91,'network');
  standby.root.rotation.y=.20;
  for(let i=0;i<5;i++) {
    const x=-2.93+i*.22;
    run([[x,1.42,-12.43],[x,1.32,-11.86],[x+.34,.43,-11.7],[-2.0+i*.16,.22,-12.29]],.018,i%2?mat.violet:mat.ice);
  }

  // Telemetry. Three servers surround a lifted readout plane with an emissive signal graph.
  const compute=rack(4.75,-27.85,.91,'telemetry');
  const compute2=rack(1.45,-28.90,.84,'telemetry');
  compute.root.rotation.y=-.14;
  const display=group(world,2.75,1.70,-26.95);
  display.rotation.y=-.13;
  pick(box(display,3.88,1.9,.12,0,0,0,mat.graphite,.07),'telemetry');
  box(display,3.68,1.70,.015,0,0,.069,mat.black,.04);
  label(display,'NETPULSE / HEARTBEAT',-.49,.61,.082,2.18);
  for(let i=0;i<6;i++) box(display,3.25,.0035,.004,0,-.55+i*.19,.084,mat.ceramic,0);
  const waveform=[];
  for(let i=0;i<120;i++) {
    const phase=i%28;
    const y=phase===10?.41:phase===12?-.29:phase===14?.16:Math.sin(i*1.2)*.023;
    waveform.push([-1.62+i*.027,-.12+y,.104]);
  }
  run(waveform,.014,mat.ice,display);
  label(display,'DEMONSTRATION',1.16,-.65,.083,.98,'#b8b8f0');
  glow(display,.2,-.05,.13,2.2,0x3573db,.38);

  // The conductor is one continuous route through the installation.
  const routePoints=[
    [2.1,.89,.11],[2.1,.87,-.95],[2.05,.48,-1.7],[1.7,.045,-2.1],
    [.6,.045,-3.6],[.6,.045,-7.7],[-.39,.045,-9.4],[-.62,.045,-11.5],
    [-1.28,1.38,-12.45],[-.86,.24,-13.3],[0,.05,-15],[0,.05,-19],
    [1.2,.05,-21.1],[3.1,.05,-22.3],[3.1,.05,-25.8],[2.67,1.30,-26.75],
    [3.15,.1,-28.5],[2.1,.055,-31.7],[1.6,.055,-34.3],[1.6,.055,-38.8],
    [2.62,.055,-42.3],[2.62,.1,-46.0],[2.62,1.65,-46.6]
  ];
  run(routePoints,.048,mat.graphite);
  const conductor=run(routePoints.map(([x,y,z])=>[x,y+.045,z]),.019,mat.ice);
  const packets=[];
  for(let i=0;i<11;i++) packets.push(glow(world,0,0,0,i===0?.89:.35,0x87d9ff,i===0?.78:.48));
  for(let i=0;i<16;i++) {
    const z=-3.8-i*2.65;
    box(world,.12,.012,.42,-1.3,.008,z,mat.violet,.01);
    box(world,.12,.012,.42,5.3,.008,z,mat.violet,.01);
  }
  for (const [name,x,z] of [['02  NETWORK',2.74,-9.6],['03  TELEMETRY',-.15,-21.1],['06  ATELIER',-1.16,-42.7]]) {
    const stencil=label(world,name,x,-.063,z,2.15,'#7986ad');
    stencil.rotation.x=-Math.PI/2;
  }

  // Closing shot. The same signal arrives at a suspended S01 on the far bench.
  const finish=group(world,3.15,0,-46.8);
  contact(3.15,-46.8,7,6);
  box(finish,4.7,.30,3.65,0,.09,0,mat.graphite,.10);
  box(finish,4.35,.07,3.30,0,.265,0,mat.aluminium,.05);
  const closingCore=group(finish,0,1.83,0);
  box(closingCore,1.41,1.41,1.41,0,0,0,mat.graphite,.10);
  for(const side of [-1,1]) {
    box(closingCore,.96,.96,.045,0,0,side*.714,mat.aluminium,.045);
    box(closingCore,.75,.75,.018,0,0,side*.74,mat.black,.03);
    for(let pin=0;pin<11;pin++) {
      const offset=(pin-5)*.103;
      box(closingCore,.037,.095,.019,offset,-.54,side*.717,mat.gold,.004);
      box(closingCore,.037,.095,.019,offset,.54,side*.717,mat.gold,.004);
      box(closingCore,.095,.037,.019,.54,offset,side*.717,mat.gold,.004);
      box(closingCore,.095,.037,.019,-.54,offset,side*.717,mat.gold,.004);
    }
  }
  for(const dimension of [1.62,2.14,2.76,3.22]) {
    const coil=new T.TorusGeometry(dimension/2,.013,6,64);
    const loop=new T.Mesh(coil,dimension<2?mat.ice:mat.violet);
    loop.rotation.x=Math.PI/2;
    loop.position.y=(dimension-2.35)*.16;
    closingCore.add(loop);
  }
  const face=label(closingCore,'S01',.16,.04,.765,.62);
  face.renderOrder=2;
  glow(closingCore,0,0,.35,4.5,0x6254f8,.48);
  for(const side of [-1,1]) {
    box(finish,.29,4.7,.48,side*2.8,2.2,-.64,mat.aluminium,.045);
    box(finish,.025,4.46,.023,side*2.8,2.21,-.39,mat.violet,.009);
  }
  box(finish,5.85,.30,.48,0,4.48,-.64,mat.aluminium,.05);

  let count=0;
  const particles=new Float32Array(190*3);
  for(let i=0;i<190;i++){
    particles[count++]=Math.sin(i*632.43)*9;
    particles[count++]=.1+(Math.cos(i*78.93)*.5+.5)*4.3;
    particles[count++]=5-(i/189)*59;
  }
  const dustGeometry=new T.BufferGeometry();
  dustGeometry.setAttribute('position',new T.BufferAttribute(particles,3));
  const dust=new T.Points(dustGeometry,new T.PointsMaterial({
    color:0xc6c7ff,size:.044,map:halo,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending
  }));
  world.add(dust);
  const position=new T.Vector3();
  const center=new T.Vector3();
  const patchBay=group(world,2.45,0,-32.3);
  box(patchBay,3.15,.20,1.68,0,.18,0,mat.graphite,.065);
  box(patchBay,2.75,1.28,.30,0,.98,-.38,mat.aluminium,.045);
  box(patchBay,2.60,1.06,.041,0,.98,-.203,mat.black,.025);
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.221;
    box(patchBay,.120,.11,.055,x,1.02,-.169,mat.edge,.013);
    box(patchBay,.077,.066,.069,x,1.02,-.146,mat.graphite,.009);
    box(patchBay,.033,.023,.026,x,1.15,-.162,i%4?mat.ice:mat.amber,.009);
  }
  label(patchBay,'PATCH / STAGE CONTROL',-.32,.63,-.169,1.58);
  for(let i=0;i<4;i++){
    const x=1.62+i*.19;
    run([[x,1.02,-32.42],[x,.71,-32.06],[x-.12,.20,-32.18],[1.47+i*.1,.08,-33.15]],.014,i%2?mat.violet:mat.ice);
  }
  run([[2.22,1.0,-32.42],[2.20,.58,-31.95],[2.12,.11,-32.01],[1.78,.052,-33.7],[1.6,.05,-35.15]],.024,mat.ice);
  batchRepeated(world,{
    moving:new Set([cover,closingCore,...network.modules,...compute2.modules]),
    min:3,
    depthSpan:7
  });
  const venue=createEventVenue({world,group,box,rod,label,glow,mat});

  function animate(t, ambient, shot) {
    world.background.copy(shot.sky);
    world.fog.color.copy(shot.sky);
    world.fog.density=shot.fog;
    key.intensity=shot.key;
    center.copy(shot.aim);
    key.position.set(center.x+2.1,center.y+7.5,center.z+4.5);
    key.target.position.copy(center);
    renderer.toneMappingExposure=shot.exposure;
    const reveal=range(t,2.75,4.03);
    cover.position.y=.62+reveal*.55;
    cover.position.z=-.69-reveal*.40;
    cover.rotation.x=-.05-reveal*.15;
    for(const [i,module] of network.modules.entries()) {
      const deployed=range(t,4.64+i*.025,5.35+i*.025);
      module.position.z=(1-deployed)*(.28+i*.14);
    }
    for(const [i,module] of compute2.modules.entries()) module.position.z=.14*(1-range(t,5.65+i*.02,6.12));
    for(const [i,packet] of packets.entries()) {
      const travel=((t*.109+ambient*.021+i/packets.length)%1+1)%1;
      packet.position.copy(conductor.getPointAt(travel,position));
    }
    closingCore.rotation.set(.17,(t-10)*.46+Math.sin(ambient*.34)*.48,.12);
    dust.position.y=Math.sin(ambient*.22)*.18;
  }
  function dispose() {
    const geometries=new Set(geometry.values()), materials=new Set(), textures=new Set([halo,brushing,grain]);
    world.traverse(node=>{
      if(node.isInstancedMesh)node.dispose();
      if(node.geometry) geometries.add(node.geometry);
      if(node.material) materials.add(node.material);
    });
    for(const material of materials) {
      if(material.map) textures.add(material.map);
      material.dispose();
    }
    for(const item of geometries) item.dispose();
    for(const item of textures) item.dispose();
    reflections.dispose();
  }
  return {world,targets,venue,animate,dispose};
}
