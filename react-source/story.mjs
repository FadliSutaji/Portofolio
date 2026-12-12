export const chapters = [
  ['atelier','Intro'], ['about','Tentang'], ['education','Pendidikan'], ['skills','Keahlian'],
  ['signal','WeldGuard'], ['network','Lab jaringan'], ['telemetry','NetPulse'],
  ['credentials','Sertifikasi'], ['events','Pengalaman'], ['projects','Journey'], ['contact','Kontak'],
].map(([id,label],target)=>({id,label,target}));

export const storyEnd = 10.4;
export const scrollLength = 1170;
export const clamp = (n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export function range(n,from,to) {
  const t=clamp((n-from)/(to-from));
  return t*t*(3-2*t);
}
export const chapterAt = t => clamp(Math.floor(t+.38),0,chapters.length-1);
export const titleWeight = (t,i) => {
  const entry = i === 0 ? 1 : range(t,i-.28,i);
  const exit = i === chapters.length-1 ? 1 : 1-range(t,i+.27,i+.55);
  return entry*exit;
};
export const venueWeight = t => range(t,7.52,7.98)*(1-range(t,8.28,8.77));
