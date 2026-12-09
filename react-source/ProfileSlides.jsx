import React, { useEffect, useRef, useState } from 'react';
import { credentials, education } from './profile-data.mjs';
import './profile.css';

const chapters = [
  ['Pendidikan', [[education.name, education.degree], [education.period, education.focus]]],
  ['Keahlian', [['Jaringan', 'MikroTik, Cisco, BGP, OSPF, VLAN, dan dual-ISP failover'], ['Sistem & Cloud', 'Linux, Docker, K3s, dan Nginx'], ['IoT & Hardware', 'ESP32, RFID, MQTT, dan WebSockets']]],
  ['Sertifikasi', credentials.slice(0, 3).map(([name, issuer, date]) => [name, issuer + ' · ' + date])]
];
export const aboutHref = location.protocol === 'file:' ? 'about/index.html' : 'about/';

export default function ProfileSlides() {
  const section = useRef(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const element = section.current;
    function update() {
      const distance = Math.max(1, element.offsetHeight - element.firstElementChild.offsetHeight);
      const progress = -element.getBoundingClientRect().top / distance;
      setSlide(Math.max(0, Math.min(2, Math.floor(progress * 3))));
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  function goTo(index) {
    const element = section.current;
    const distance = element.offsetHeight - element.firstElementChild.offsetHeight;
    window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top + distance * (index + .15) / 3,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const [title, rows] = chapters[slide];
  return <section ref={section} id="profil" className="profile-section" aria-labelledby="profile-label">
    <div className="profile-sticky">
      <div className="profile-meta"><h2 id="profile-label">Profil Teknis</h2><span>0{slide + 1} / 03</span></div>
      <div className="profile-grid">
        <div className="profile-visual">
          <img src="assets/profile-scene.png" loading="lazy" alt="" />
          <h3 key={title}>{title}</h3>
        </div>
        <div className="profile-content">
          <div aria-live="polite">
            <dl key={title} className="profile-rows">
              {rows.map(([term, body]) => <div key={term}><dt>{term}</dt><dd>{body}</dd></div>)}
            </dl>
          </div>
          {slide === 2 && <a className="profile-more" href={aboutHref + '#kredensial'}>Baca lebih lanjut ↗</a>}
        </div>
      </div>
      <nav className="profile-controls" aria-label="Slide profil">
        {chapters.map(([label], index) => <button key={label} type="button" aria-pressed={index === slide} onClick={() => goTo(index)}>{label}</button>)}
      </nav>
    </div>
  </section>;
}
