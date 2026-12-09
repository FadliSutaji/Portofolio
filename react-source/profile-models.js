import * as T from 'three';

export function createProfileModels() {
  const stone = new T.MeshStandardMaterial({ color: 0xe3e6eb, roughness: .82 });
  const slate = new T.MeshStandardMaterial({ color: 0x566278, roughness: .7 });
  const yellow = new T.MeshStandardMaterial({ color: 0xe5bf49, roughness: .55 });
  const campus = new T.Group();
  const network = new T.Group();
  const credential = new T.Group();

  function mesh(group, geometry, material, x, y, z) {
    const object = new T.Mesh(geometry, material);
    object.position.set(x, y, z);
    group.add(object);
    return object;
  }
  function box(group, material, x, y, z, w, h, d) {
    return mesh(group, new T.BoxGeometry(w, h, d), material, x, y, z);
  }

  // UGM-inspired facade: symmetrical wings, tall portico and recessed arcades.
  const roofTile = new T.MeshStandardMaterial({color: 0x77524e, roughness: .88});
  const red = new T.MeshStandardMaterial({color: 0xc42f35, roughness: .75});
  box(campus, slate, 0, -1.11, 0, 7.4, .17, 2.9);
  for (const side of [-1, 1]) {
    box(campus, stone, side * 2.52, -.12, -.27, 2.2, 1.73, 1.72);
    box(campus, roofTile, side * 2.52, .82, -.27, 2.35, .17, 1.94);
    for (let bay = 0; bay < 4; bay++) {
      const x = side * (1.7 + .55 * bay);
      for (const y of [-.61, -.03, .53]) box(campus, slate, x, y, .6, .33, .33, .035);
      box(campus, stone, x - .22, -.1, .67, .065, 1.7, .11);
    }
    for (const y of [-.33, .24]) box(campus, stone, side * 2.52, y, .68, 2.25, .07, .16);
  }
  box(campus, stone, 0, -.03, -.22, 3.03, 1.94, 2.02);
  const roof = mesh(campus, new T.CylinderGeometry(.63, 1.48, .34, 4), roofTile, 0, 1.13, -.17);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.52, 1, 1.02);
  box(campus, stone, 0, .94, .1, 3.37, .12, 2);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * .42;
    for (const [y, r, h] of [[-.68, .15, .37], [.11, .1, .23]]) {
      box(campus, slate, x, y, .8, r * 2, h, .025);
      const cap = mesh(campus, new T.CircleGeometry(r, 14, 0, Math.PI), slate, x, y + h / 2, .82);
      cap.renderOrder = 1;
    }
    mesh(campus, new T.CylinderGeometry(.043, .055, .96, 12), stone, x - .19, .38, .99);
  }
  mesh(campus, new T.CylinderGeometry(.043, .055, .96, 12), stone, 1.45, .38, .99);
  box(campus, stone, 0, -.17, .97, 3.04, .09, .25);
  for (let i = 0; i < 4; i++) box(campus, stone, 0, -.99 + i * .055, 1.32 - i * .075, 3.22, .07, .35);
  mesh(campus, new T.CylinderGeometry(.015, .022, 2.65, 10), slate, 0, .26, 1.29);
  box(campus, red, .26, 1.5, 1.29, .49, .12, .018);
  box(campus, stone, .26, 1.38, 1.29, .49, .12, .018);
  campus.children.forEach((part, index) => {
    part.userData.home = part.position.clone();
    part.userData.homeScale = part.scale.clone();
    part.userData.drift = new T.Vector3(Math.sin(index * 2.4) * 5, 2 + index % 5 * .56, Math.cos(index * 2.4) * 3);
  });

  // Three network units with ports and two physical patch leads.
  box(network, slate, 0, -1.08, 0, 4, .16, 2.45);
  for (let row = 0; row < 3; row++) {
    const y = -.65 + row * .59;
    box(network, stone, 0, y, 0, 3.35, .44, 1.66);
    box(network, slate, .16, y, .85, 2.77, .27, .045);
    for (let port = 0; port < 8; port++) {
      box(network, port < 2 ? yellow : stone, -.94 + port * .29, y, .88, .16, .11, .035);
    }
    box(network, yellow, -1.4, y, .84, .14, .14, .045);
  }
  for (const x of [-.94, -.65]) {
    const lead = new T.CatmullRomCurve3([
      new T.Vector3(x, .53, .88), new T.Vector3(x, .6, 1.34),
      new T.Vector3(x + .46, -.56, 1.53), new T.Vector3(x + .58, -.65, .88)
    ]);
    mesh(network, new T.TubeGeometry(lead, 24, .035, 8), yellow, 0, 0, 0);
  }

  // A framed document, an embossed seal and two ribbon tails.
  box(credential, slate, 0, 0, 0, 3.1, 2.72, .18);
  box(credential, stone, 0, 0, .13, 2.85, 2.47, .1);
  box(credential, yellow, -.54, .63, .19, 1.35, .12, .025);
  for (let i = 0; i < 3; i++) box(credential, slate, -.44, .31 - i * .24, .19, 1.57 - i * .23, .055, .025);
  for (const side of [-1, 1]) {
    const tail = box(credential, yellow, .7 + side * .14, -.69, .23, .17, .54, .05);
    tail.rotation.z = side * .28;
  }
  const seal = mesh(credential, new T.CylinderGeometry(.37, .37, .095, 24), yellow, .7, -.35, .27);
  seal.rotation.x = Math.PI / 2;
  mesh(credential, new T.TorusGeometry(.245, .023, 8, 32), slate, .7, -.35, .33);
  credential.children.forEach((part, index) => {
    part.userData.home = part.position.clone();
    part.userData.angle = part.rotation.z;
    part.userData.drift = new T.Vector3(Math.sin(index * 2.4) * 4.5, 2.4 - index * .36, Math.cos(index * 2.4) * 2.5);
  });
  return [campus, network, credential];
}
