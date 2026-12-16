import type Phaser from 'phaser';
import * as T from 'three';
import type { Location } from '../../data/locations.ts';
import type { Body } from '../art/cars.ts';
import { box, paint, stage } from './stage.ts';
import { motor } from './car.ts';
import { palm } from './course.ts';

// Keep the walking plane at exactly 20 layout pixels per metre. Doors,
// prompts and the animated Phaser walker retain their original coordinates.
export function street(scene: Phaser.Scene, loc: Location, owned?: { body: Body; color: string }) {
  const view = stage(scene, loc.look);
  if (!view) return;
  const { world, texture, camera, night } = view;
  const width = loc.width / 20;
  const distance = 5.4 / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(0, 3.7, distance);
  const seaside = loc.look === 'dusk';
  const glow = new T.MeshBasicMaterial({ color: 0xffec92 });
  const neon = new T.MeshBasicMaterial({ color: night ? 0xff53ac : 0x6affef });
  const pavement = paint(512, 256, (c) => {
    c.fillStyle = '#968fa0';
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 3 ? '#d6c7b7' : '#cfbfad';
        c.fillRect(i * 64, j * 64, 63, 63);
      }
  });
  pavement.wrapS = T.RepeatWrapping;
  pavement.repeat.x = width / 5;
  const walk = new T.Mesh(
    new T.PlaneGeometry(width + 22, 9),
    new T.MeshLambertMaterial({ map: pavement }),
  );
  walk.rotation.x = -Math.PI / 2;
  walk.position.set(width / 2, 0, -3.85);
  world.add(walk);
  box(world, '#d8bea0', width / 2, -0.1, 0.66, width + 22, 0.2, 0.18);
  box(world, '#45455b', width / 2, -0.3, 4, width + 22, 0.23, 7);
  for (let i = -8; i < width + 10; i += 3) box(world, '#ffdc78', i, -0.177, 3.35, 1.65, 0.01, 0.11);
  const water = paint(512, 256, (c) => {
    c.fillStyle = '#198abe';
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 550; i++) {
      c.fillStyle = i % 2 ? '#f7ca87' : '#88d9fd';
      c.fillRect(Math.random() * 512, Math.random() * 256, Math.random() * 35, 2);
    }
  });
  water.wrapS = water.wrapT = T.RepeatWrapping;
  water.repeat.set(16, 24);
  const inland = {
    night: '#313356',
    day: '#87ae58',
    forest: '#38745b',
    snow: '#e6faff',
    desert: '#df993d',
    dusk: '#0088cc',
  };
  const horizon = new T.Mesh(
    new T.PlaneGeometry(600, 350),
    new T.MeshBasicMaterial(seaside ? { map: water } : { color: inland[loc.look] }),
  );
  horizon.rotation.x = -Math.PI / 2;
  horizon.position.set(width / 2, -0.7, -180);
  world.add(horizon);
  for (let x = -6; x < width + 10; x += 2) {
    box(world, '#374063', x, 0.55, -7, 0.084, 1.1, 0.084);
    if (!seaside) {
      const height = 4 + 3 * Math.sin(x * 39);
      if (loc.look === 'forest' || loc.look === 'snow') {
        const tree = new T.Mesh(
          new T.ConeGeometry(2, height + 4, 8),
          new T.MeshLambertMaterial({ color: loc.look === 'snow' ? '#cbfaff' : '#16664b' }),
        );
        tree.position.set(x, height / 2 + 1, -12 - Math.abs(x % 6));
        world.add(tree);
      } else if (x % 4 === 0) {
        box(
          world,
          loc.look === 'desert' ? '#e28850' : '#536285',
          x,
          height,
          -17,
          3.8,
          height * 2,
          6,
        );
        for (let i = 1; i < height * 2; i += 1.5) box(world, neon, x, i, -13.98, 3, 0.24, 0.05);
      }
    }
  }
  for (const y of [0.5, 1.05]) box(world, '#394365', width / 2, y, -7, width + 20, 0.06, 0.06);
  for (const [index, b] of loc.buildings.entries()) {
    const map = texture(b.art),
      w = (map.image as HTMLCanvasElement).width / 40,
      h = (map.image as HTMLCanvasElement).height / 40,
      x = b.x / 20;
    const face = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, alphaTest: 0.4 }),
    );
    face.position.set(x, h / 2, -1.65);
    world.add(face);
    if (!['gate', 'travel', 'trailer'].includes(b.kind)) {
      box(world, '#594559', x, h * 0.43, -3.72, w * 0.945, h * 0.86, 4);
      box(world, '#31344d', x, h * 0.804, -1.47, w * 0.98, 0.16, 0.64);
      box(world, index % 2 ? neon : glow, x, h * 0.794, -1.14, w * 0.98, 0.045, 0.04);
      for (const side of [-1, 1]) {
        box(world, '#453749', x + side * w * 0.46, h * 0.396, -1.52, 0.13, h * 0.792, 0.26);
        box(world, glow, x + side * w * 0.46, h * 0.72, -1.36, 0.095, 0.63, 0.08);
      }
    }
    const next = loc.buildings[index + 1];
    if (!next) continue;
    const mid = (b.x + next.x) / 40;
    box(world, '#3c3852', mid, 1.98, -1.06, 0.115, 3.96, 0.115);
    box(world, '#302b46', mid, 0.29, -1.06, 0.28, 0.58, 0.28);
    box(world, '#303951', mid, 4, -0.78, 0.21, 0.18, 0.8);
    box(world, glow, mid, 3.875, -0.66, 0.18, 0.077, 0.47);
    if (seaside) {
      const tree = new T.Group();
      palm(tree);
      tree.position.set(mid + 0.75, 0, -5);
      world.add(tree);
    }
  }
  function park(x: number, body: Body, color: string) {
    const car = motor(body, color, false);
    car.root.rotation.y = -1.32;
    car.root.position.set(x / 20, -0.177, 1.97);
    world.add(car.root);
  }
  const garage = loc.buildings.find((b) => b.kind === 'garage');
  if (garage && owned) park(garage.x + 134, owned.body, owned.color);
  if (seaside) {
    park(585, 'coupe', '#412466');
    park(848, 'hatch', '#239771');
  }
  const shade = new T.Mesh(
    new T.CircleGeometry(0.46, 24),
    new T.MeshBasicMaterial({ color: 0x1b1734, transparent: true, opacity: 0.49 }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.scale.y = 0.55;
  world.add(shade);
  return (scroll: number, x: number, time: number) => {
    camera.position.x = (scroll + 192) / 20;
    shade.position.set(x / 20, 0.02, 0);
    water.offset.x = time * 0.048;
    view.draw();
  };
}
