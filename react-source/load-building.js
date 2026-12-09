import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

let embeddedModel;

export function loadBuilding(onLoad, onError) {
  const loader = new GLTFLoader();
  const data = document.getElementById('model-data');
  if (data) {
    embeddedModel ??= Uint8Array.from(atob(data.textContent), character => character.charCodeAt(0)).buffer;
    loader.parse(embeddedModel, './assets/', onLoad, onError);
    return;
  }
  loader.load('./assets/Atelier-IoT.glb', onLoad, undefined, onError);
}
