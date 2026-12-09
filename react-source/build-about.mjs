import {mkdir, writeFile} from 'node:fs/promises';
import {credentials, education, skills} from './profile-data.mjs';

const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const link = (url, label) => url ? `<a href="${escape(url)}">${escape(label)} ↗</a>` : '';
const credentialRows = (start, end) => credentials.slice(start, end).map(([name, issuer, date, url, action]) => `
  <li><h4>${escape(name)}</h4><p>${[issuer, date].filter(Boolean).map(escape).join(' · ')}</p>${link(url, action)}</li>`).join('');

const about = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>About — Fadli Sutaji Muidita</title>
<style>
:root {color-scheme: light dark; --bg:#eaecf2; --ink:#172237; --muted:#46546b; --line:#cdd6e5; --accent:#184fae}
@media(prefers-color-scheme:dark){:root{--bg:#121824;--ink:#eef4ff;--muted:#bccae0;--line:#3d4d66;--accent:#a6c6ff}}
*{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.65 Inter,system-ui,sans-serif}
header,main{max-width:1600px;margin:auto;padding-inline:clamp(20px,5vw,64px)}
header{display:flex;flex-wrap:wrap;gap:18px;padding-block:24px;border-bottom:1px solid var(--line)}
a{color:var(--accent);text-underline-offset:.23em} :focus-visible{outline:2px solid var(--accent);outline-offset:4px}
section{padding-block:clamp(32px,7vw,74px);border-bottom:1px solid var(--line);scroll-margin-top:24px}
h1{margin:0;font-size:clamp(2.5rem,8vw,12rem);line-height:1.04;letter-spacing:-.065em}
h2{font-size:clamp(1.6rem,4vw,3rem);letter-spacing:-.045em;margin:0 0 20px}
h3,h4,p{margin:0 0 .35rem} p{color:var(--muted)} .intro p{margin-top:20px;max-width:55ch}
ul,ol{padding:0;margin:0;list-style:none} .rows li{padding:14px 0;border-top:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 30px;margin-bottom:24px}
@media(max-width:600px){.grid{grid-template-columns:1fr}}

.hero-meta {display:grid;grid-template-columns:repeat(4,1fr);gap:12px;border-bottom:1px solid var(--line);padding-bottom:16px;margin-bottom:40px;font-size:.75rem;letter-spacing:.06em;text-transform:uppercase}
.chapter {display:grid;grid-template-columns:minmax(160px,1fr) 3fr;gap:24px}
.chapter-label {color:var(--accent);font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}
.statement {font-size:clamp(1.4rem,3.5vw,3.5rem);line-height:1.17;color:var(--ink);letter-spacing:-.035em;max-width:24ch}
.tags {display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;}
.tags li {padding:3px 12px;border:1px solid var(--line);border-radius:30px;font-size:.85rem}
.credentials {counter-reset:credential}
.credentials > li {counter-increment:credential;display:grid;grid-template-columns:2.5rem 1fr;gap:4px 12px}
.credentials > li::before {content:counter(credential,decimal-leading-zero);grid-row:span 3;color:var(--accent);font-size:.8rem}
@media(max-width:700px){.chapter{grid-template-columns:1fr}.hero-meta{grid-template-columns:1fr 1fr}}
</style></head><body>
<header><a href="../index.html">← Portofolio</a><a href="#pendidikan">Pendidikan</a><a href="#keahlian">Keahlian</a><a href="#kredensial">Kredensial</a></header>
<main>
<section class="intro"><div class="hero-meta"><span>About</span><span>Network &amp; IoT Engineering</span><span>Yogyakarta, Indonesia</span><span>UGM · D4 TRI</span></div><h1>Fadli Sutaji Muidita</h1></section>
<section class="chapter"><div class="chapter-label">(01) Perkenalan</div><div><h2>Dari sensor ke server.</h2><p class="statement">Saya mempelajari bagaimana perangkat, jaringan, dan server bekerja sebagai satu sistem.</p><p>Fokus saya mencakup networking, cloud infrastructure, dan Industrial IoT.</p></div></section>
<section class="chapter" id="pendidikan"><div class="chapter-label">(02) Pendidikan</div><div><h2>${escape(education.name)}</h2><ul class="rows"><li><h3>${escape(education.period)}</h3><p>${escape(education.degree)} · Sekolah Vokasi</p><p>${escape(education.focus)}</p></li></ul></div></section>
<section class="chapter" id="keahlian"><div class="chapter-label">(03) Keahlian</div><div><h2>Teknologi yang saya gunakan.</h2><ul class="rows grid">${skills.map(([name, list, project, url]) => `<li><h3>${escape(name)}</h3><ul class="tags">${list.split(', ').map(skill => `<li>${escape(skill)}</li>`).join('')}</ul>${link(url, project)}</li>`).join('')}</ul></div></section>
<section class="chapter" id="kredensial"><div class="chapter-label">(04) Sertifikasi</div><div><h2>Kredensial dan pelatihan.</h2>
<h3>Sertifikasi</h3><ol class="rows credentials">${credentialRows(0, 4)}</ol>
<h3>Pelatihan dan penyelesaian kursus</h3><ol class="rows credentials">${credentialRows(4, 9)}</ol>
<h3>Badge Credly</h3><ol class="rows credentials">${credentialRows(9)}</ol>
</div></section></main></body></html>
`;
const folder = new URL('../about/', import.meta.url);
export async function buildAbout() {
  await mkdir(folder, {recursive:true});
  await writeFile(new URL('index.html', folder), about);
}
