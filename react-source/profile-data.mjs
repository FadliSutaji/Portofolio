export const profileBio = 'Mahasiswa Sarjana Terapan (D4) Teknologi Rekayasa Internet / Bachelor of Applied Science in Internet Engineering UGM dengan fokus pada jaringan komputer dan administrasi server Linux. Memiliki pengalaman praktikum dan proyek dalam konfigurasi jaringan (BGP, OSPF, VLAN, Dual-ISP Failover) pada perangkat MikroTik dan Cisco, serta mengelola deployment layanan berbasis server Linux dan Docker.';

export const education = {
  name: 'Universitas Gadjah Mada',
  degree: 'D4 Teknologi Rekayasa Internet',
  period: 'Agustus 2024–sekarang',
  focus: 'Network Engineering, System Administration, Cloud Computing, Internet of Things'
};

export const skills = [
  ['Jaringan', 'Routing & Switching, TCP/IP, MikroTik RouterOS, Cisco IOS, BGP Multi-AS, OSPF, VLAN 802.1Q, HSRP, NAT, EoIP Tunneling, VPN (PPTP/L2TP), DHCP, DNS, Firewall Filtering, Subnetting/VLSM, Wireshark, Network Troubleshooting', 'IT Infrastructure Lab', 'https://github.com/FadliSutaji/it-infra-lab'],
  ['Sistem & Cloud', 'Linux (Ubuntu Server), Kubernetes (K3s), VPS Deployment, Docker, Nginx, SSH, Bash Scripting, System Administration, Backup & Recovery, Infrastructure Support', 'NetPulse', 'https://github.com/FadliSutaji/NetPulse'],
  ['IoT & Hardware', 'ESP32, Arduino Uno, RFID (RC522), Hardware Relay Interlock, Sensor Interfacing, Telemetri Real-Time, MQTT, WebSockets', 'WeldGuard', 'https://github.com/FadliSutaji/Weldguard'],
  ['Pemrograman & Basis Data', 'Python, C/C++, JavaScript, FastAPI, REST APIs, YOLOv8 Object Detection, MySQL', 'WeldGuard', 'https://github.com/FadliSutaji/Weldguard'],
  ['Tools & Dokumentasi', 'Winbox, Cisco Packet Tracer, Visual Studio Code, Git/GitHub, Network Documentation', 'IT Infrastructure Lab', 'https://github.com/FadliSutaji/it-infra-lab']
];

const omada = ['https://training.omadanetworks.com/', 'Portal penerbit'];
export const credentials = [
  ['OCNA – Routing & Switching', 'TP-Link', 'November 2026', ...omada],
  ['OCNA – Wireless', 'TP-Link', 'November 2026', ...omada],
  ['Certified Network Security Fundamentals (CNSF)', 'Red Team Leaders', 'November 2026', 'https://courses.redteamleaders.com/exam-completion/ed952644bc81236f', 'Lihat kredensial'],
  ['VIGI VCSA', 'TP-Link', '', ...omada],
  ['Fundamental of Associate Network Administrator – Nasional', 'Digital Talent Scholarship', '11 November 2026', 'https://digitalent.komdigi.go.id/cek-sertifikat', 'Portal validasi'],
  ...[
    ['HCIA-AI V4.0 Course', '7 April 2026'],
    ['HCIA-Big Data V3.5 Course', '9 April 2026'],
    ['HCIA-Cloud Computing V5.5 Course', '15 Oktober 2026'],
    ['HCIA-Data Center Facility V2.0 Course', '9 April 2026']
  ].map(([name, date]) => [name, 'Huawei ICT Academy', date]),
  ...[
    ['English for IT 2', '08078002-e673-4a5b-8abc-ca9371541c71'],
    ['Creating Compelling Reports', 'dc1e07ed-22e0-4ed5-bfa4-4aff0e7b593c'],
    ['CCNA: Introduction to Networks', '65a4cad0-7517-4eb9-892f-0d6623411d9b'],
    ['CyberOps Associate', '07f6a955-a8e2-42a5-bfe1-65496db5da3f'],
    ['Introduction to IoT', 'f1e03bc4-ab78-421e-af87-cb2e07debd93'],
    ['Python Essentials 2', 'ec13139d-4f9e-4884-b017-a6691c708d07'],
    ['English for IT 1', '41261a61-df4f-4294-a323-b8b022c088b1'],
    ['Python Essentials 1', '8513c6d0-8640-4f23-a979-283528c01761']
  ].map(([name, id]) => [name, '', '', 'https://www.credly.com/badges/' + id + '/linked_in_profile', 'Lihat badge'])
];
