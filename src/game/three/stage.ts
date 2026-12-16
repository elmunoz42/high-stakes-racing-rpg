import * as T from 'three';
import type Phaser from 'phaser';
import type { LookId } from '../../race/track.ts';

let renderer: T.WebGLRenderer | undefined;
export function stage(scene: Phaser.Scene, look: LookId) {
  if (new URLSearchParams(location.search).get('graphics') === 'classic') return;
  if (!renderer) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!context) return;
    renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
    renderer.setSize(1280, 720, false);
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  }
  const gpu = renderer;
  const canvas = gpu.domElement;
  canvas.dataset.world = scene.scene.key;
  document.getElementById('stage')!.prepend(canvas);
  const world = new T.Scene();
  const camera = new T.PerspectiveCamera(49, 16 / 9, 0.12, 950);
  const night = look === 'night';
  const haze = night
    ? 0x493264
    : look === 'dusk'
      ? 0xffc692
      : look === 'desert'
        ? 0xffdfac
        : 0xc7eeff;
  world.background = new T.Color(haze);
  world.fog = new T.Fog(haze, night ? 36 : 58, night ? 190 : 290);
  world.add(
    new T.HemisphereLight(
      night ? 0x99afff : 0xfffaff,
      night ? 0x9862ce : 0x928ab2,
      night ? 1.35 : 2.05,
    ),
  );
  const sun = new T.DirectionalLight(night ? 0xff83be : 0xffe3bb, night ? 1.7 : 2.25);
  sun.position.set(-8, 8, 4);
  world.add(sun);
  const sky = scene.scene.key === 'Interior' ? new T.Group() : panorama(look, haze);
  world.add(sky);
  const textures = new Map<string, T.Texture>();
  function texture(key: string) {
    let t = textures.get(key);
    if (!t) {
      t = new T.CanvasTexture(scene.textures.get(key).getSourceImage() as HTMLCanvasElement);
      t.colorSpace = T.SRGBColorSpace;
      textures.set(key, t);
    }
    return t;
  }
  scene.events.once('shutdown', () => {
    canvas.remove();
    world.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) {
          m.map?.dispose();
          m.dispose();
        }
      }
    });
    world.clear();
    textures.clear();
    gpu.renderLists.dispose();
  });
  return {
    world,
    sky,
    camera,
    texture,
    night,
    draw() {
      sky.position.copy(camera.position);
      gpu.render(world, camera);
    },
  };
}
export type Stage = NonNullable<ReturnType<typeof stage>>;

export function box(
  parent: T.Object3D,
  mat: T.Material | string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const o = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    typeof mat === 'string' ? new T.MeshLambertMaterial({ color: mat }) : mat,
  );
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}

export function paint(w: number, h: number, fn: (c: CanvasRenderingContext2D) => void) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  fn(a.getContext('2d')!);
  const t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function panorama(look: LookId, haze: number) {
  const night = look === 'night',
    warm = look === 'dusk' || look === 'desert';
  const map = paint(4096, 1024, (c) => {
    let seed = 39;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const grad = c.createLinearGradient(0, 0, 0, 540);
    grad.addColorStop(0, night ? '#030824' : warm ? '#1555ae' : '#0363d3');
    grad.addColorStop(0.54, night ? '#17175c' : warm ? '#629cdd' : '#44caff');
    grad.addColorStop(0.82, night ? '#743d87' : warm ? '#ff997b' : '#9feaff');
    grad.addColorStop(1, '#' + haze.toString(16));
    c.fillStyle = grad;
    c.fillRect(0, 0, 4096, 1024);
    if (night) {
      c.fillStyle = '#fff';
      for (let i = 0; i < 1900; i++) c.fillRect(rand() * 4096, rand() * 445, 1.5, 1.5);
    }
    for (let i = 0; i < 52; i++) {
      const x = 80 + rand() * 3736,
        y = 230 + rand() * 198;
      for (let j = 0; j < 18; j++) {
        const dx = rand() * 200,
          r = 8 + rand() * Math.sin((dx / 200) * Math.PI) * 43;
        const g = c.createLinearGradient(0, y - r * 1.8, 0, y + 6);
        g.addColorStop(0, night ? '#636297' : warm ? '#fff4db' : '#ffffff');
        g.addColorStop(1, night ? '#393064' : warm ? '#e58e9b' : '#9dd5f8');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x + dx, y - r * 0.79, r * 1.6, r, 0, 0, 7);
        c.fill();
      }
    }
    for (const x of [1830]) {
      const y = night ? 327 : 405;
      const glow = c.createRadialGradient(x, y, 34, x, y, 175);
      glow.addColorStop(0, night ? '#97ffff88' : '#ffed9bff');
      glow.addColorStop(1, '#ffb58100');
      c.fillStyle = glow;
      c.fillRect(x - 175, y - 175, 350, 350);
      c.fillStyle = night ? '#dcfbff' : '#ffffd5';
      c.beginPath();
      c.arc(x, y, night ? 21 : 39, 0, 7);
      c.fill();
    }
    for (let k = 0; k < 2; k++) {
      c.fillStyle = night
        ? ['#37265b', '#221f48'][k]!
        : warm
          ? ['#cc8191', '#815e88'][k]!
          : ['#7fadd0', '#507da6'][k]!;
      c.beginPath();
      c.moveTo(0, 540);
      for (let x = 0; x <= 4100; x += 5)
        c.lineTo(x, 476 + k * 22 + Math.sin(x * 0.019) * 12 + Math.sin(x * 0.048) * 7 + rand() * 6);
      c.lineTo(4100, 540);
      c.fill();
    }
    if (look === 'dusk' || night || look === 'day')
      for (let i = 0; i < 420; i++) {
        const x = rand() * 4096,
          y = 510 - rand() ** 3 * 58;
        c.fillStyle = night ? '#171836' : '#505579';
        c.fillRect(x, y, 16, 535 - y);
        c.fillStyle = night ? '#ffacdb' : '#ffe3a4';
        for (let j = y + 3; j < 510; j += 5) if (rand() > 0.42) c.fillRect(x + 2, j, 10, 1.6);
      }
  });
  const geo = new T.CylinderGeometry(400, 400, 628, 128, 1, true);
  geo.scale(-1, 1, 1);
  return new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ map, fog: false, side: T.DoubleSide, depthWrite: false }),
  );
}
