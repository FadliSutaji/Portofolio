export const events=[
  {
    id:'ted-25',sort:202506,short:'Tech Enthusiast',year:'2025',date:'Juni–November 2025',
    name:'Tech Enthusiast Day',role:'Koordinator Perkap & Loko',layout:'logistics',accent:0xff9861,sky:0x292533,
    eye:[7.9,4.6,-30.1],aim:[-.6,.85,-36.9],fov:41,
    story:'Saya mengoordinasikan perlengkapan, kebutuhan logistik, dan tata letak dari loading in hingga loading out.',
    scene:'Loading bay, rak perlengkapan, dan road cases',
    gallery:[
      {file:'ted-25-1.png',label:'Foto 1',caption:'Dokumentasi acara.'},
      {file:'ted-25-2.png',label:'Foto 2',caption:'Dokumentasi acara.'},
    ],
  },
  {
    id:'icd-creative-25',sort:202510,short:'ICD Creative',year:'2025',date:'Oktober–November 2025',
    name:'UGM Integrated Career Days',role:'Creative',layout:'installation',accent:0xf788b7,sky:0x291c33,
    eye:[8.45,3.8,-30.7],aim:[-.28,1.45,-38.3],fov:41,
    story:'Saya ikut mengembangkan konsep dan instalasi kreatif, serta mengarahkan jalannya acara di panggung.',
    scene:'Instalasi modular dengan panel dan elemen gantung',
    gallery:[
      {file:'icd-creative-25-1.png',label:'Foto 1',caption:'Dokumentasi acara.'},
      {file:'icd-creative-25-2.png',label:'Foto 2',caption:'Dokumentasi acara.'},
    ],
  },
  {
    id:'ugmfc-26',sort:202600,short:'UGMFC',year:'2026',date:'2026',
    name:'UGMFC 2026',role:'Koordinator',layout:'ceremony',accent:0xeeb967,sky:0x2a2337,
    eye:[8,3.35,-31],aim:[-.35,1.65,-38.5],fov:42,
    story:'Saya mengoordinasikan penyusunan konsep acara serta rundown opening dan closing ceremony.',
    scene:'Podium, jalur prosesi, dan lampu panggung',
    gallery:[
      {file:'ugmfc-26-1.jpeg',label:'Foto 1',caption:'Dokumentasi acara.'},
      {file:'ugmfc-26-2.jpeg',label:'Foto 2',caption:'Dokumentasi acara.'},
      {file:'ugmfc-26-3.jpeg',label:'Foto 3',caption:'Dokumentasi acara.'},
    ],
  },
  {
    id:'vcd-26',sort:202604,short:'VCD SV UGM',year:'2026',date:'April–Mei 2026',
    name:'Vocational Career Day SV UGM',role:'Technical',layout:'expo',accent:0x65dae4,sky:0x1b303e,
    eye:[8.6,5.3,-29.7],aim:[-.25,1.1,-38.5],fov:43,
    story:'Saya terlibat dalam kepanitiaan Technical Vocational Career Day SV UGM.',
    scene:'Lorong expo, booth, dan workstation teknis',
  },
  {
    id:'icd-jun-26',sort:202605,short:'ICD Juni',year:'2026',date:'Mei–Juni 2026',
    name:'UGM Integrated Career Days',role:'Technical',layout:'puzzle',accent:0x819dff,sky:0x1d2540,
    eye:[7.2,3.65,-30.0],aim:[-.5,1.48,-38.75],fov:37,
    story:'Saya ikut menyiapkan kebutuhan teknis dan instalasi kreatif.',
    scene:'Panggung simbolisasi dengan kepingan puzzle modular',
    gallery:[
      {file:'icd-jun-26-1.png',label:'Foto 1',caption:'Dokumentasi acara.'},
      {file:'icd-jun-26-2.png',label:'Foto 2',caption:'Dokumentasi acara.'},
    ],
  },
  {
    id:'icd-nov-26',sort:202611,short:'ICD November',year:'2026',date:'November 2026',
    name:'UGM Integrated Career Days',role:'Technical',layout:'pixel',accent:0x9c90ff,sky:0x201e43,
    eye:[7.5,3.55,-30.25],aim:[-.37,1.65,-38.05],fov:42,
    story:'Saya ikut menyiapkan kebutuhan teknis untuk simbolisasi.',
    scene:'FOH, panel LED Pixel Pathways, dan rig simbolisasi',
    gallery:[
      {file:'icd-nov-26-1.png',label:'Foto 1',caption:'Dokumentasi acara.'},
      {file:'icd-nov-26-2.png',label:'Foto 2',caption:'Dokumentasi acara.'},
    ],
  },
  {
    id:'gmsc-26',sort:202612,short:'GMSC',year:'2026',date:'Desember 2026',
    name:'GMSC Concert Festival',role:'Usher',layout:'concert',accent:0xc86dff,sky:0x251537,
    eye:[6.45,2.08,-29.85],aim:[-.64,1.45,-38.65],fov:44,
    story:'Saya bertugas sebagai usher. Venue ditampilkan dari jalur masuk audiens menuju panggung konser.',
    scene:'Jalur audiens, barikade, dan rig audio konser',
  },
];
export const featuredEvent=events.findIndex(event=>event.id==='icd-nov-26');
export const stepEvent=(index,delta)=>Math.max(0,Math.min(events.length-1,index+delta));
