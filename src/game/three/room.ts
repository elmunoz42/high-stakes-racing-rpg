import * as T from 'three';
import type Phaser from 'phaser';
import type { Building } from '../../data/locations.ts';
import type { Body } from '../art/cars.ts';
import { box, paint, stage } from './stage.ts';
import { motor } from './car.ts';

export function room(
  scene: Phaser.Scene,
  building: Building,
  owned?: { body: Body; color: string },
) {
  const bar = building.kind === 'bar' || building.kind === 'lounge';
  const garage = building.kind === 'garage';
  const view = stage(scene, bar ? 'night' : 'day');
  if (!view) return;
  const { world, camera, texture } = view;
  // Map the original room painting onto the rear wall. Keep the floor
  // in perspective, with the walking plane at 40 layout pixels per metre.
  const distance = 2.7 / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(0, 1.9, distance);
  const depth = 3.2;
  const scale = (distance + depth) / distance;
  const mural = new T.Mesh(
    new T.PlaneGeometry(9.9 * scale, 5.4 * scale),
    new T.MeshBasicMaterial({ map: texture(building.room ?? 'room-garage') }),
  );
  mural.position.set(0, 1.9, -depth);
  world.add(mural);
  const tiles = paint(256, 256, (c) => {
    c.fillStyle = bar ? '#282344' : '#505869';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = bar ? '#423056' : '#6c7480';
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);
    c.strokeStyle = '#15162e';
    c.strokeRect(0, 0, 256, 256);
    c.strokeRect(0, 0, 128, 128);
    c.strokeRect(128, 128, 128, 128);
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  tiles.repeat.set(10, 4);
  const floor = new T.Mesh(
    new T.PlaneGeometry(16, 6.4),
    new T.MeshPhongMaterial({ map: tiles, shininess: 22 }),
  );
  floor.rotation.x = -Math.PI / 2;
  world.add(floor);
  const accent = bar ? 0xff558e : garage ? 0x52caff : 0xffc064;
  const strip = new T.MeshBasicMaterial({ color: accent });
  for (const side of [-1, 1]) {
    // Leave the exit sign on the far left unobstructed.
    const post = side < 0 ? -5.02 : 6.54;
    box(world, '#232339', post, 2.2, -2.8, 0.21, 4.4, 0.36);
    box(world, strip, post, 2.2, -2.59, 0.055, 4.4, 0.05);
    box(world, '#222039', side * 3.1, 4.35, -2.43, 3.48, 0.15, 0.39);
    box(world, strip, side * 3.1, 4.262, -2.43, 3.4, 0.04, 0.32);
    const bulb = new T.PointLight(accent, 5, 5);
    bulb.position.set(side * 3, 2.5, -1.7);
    world.add(bulb);
  }
  if (garage && owned) {
    const auto = motor(owned.body, owned.color, false);
    auto.root.position.set(-0.79, 0.95, -1.68);
    auto.root.rotation.y = -1.34;
    world.add(auto.root);
    box(world, '#242c42', -0.79, 0.85, -1.68, 4.77, 0.19, 2.62);
    box(world, strip, -0.79, 0.89, -0.36, 4.76, 0.043, 0.03);
    for (const s of [-1, 1]) {
      box(world, '#ed9928', -0.79 + s * 2.13, 0.42, -1.66, 0.24, 0.84, 1.48);
      box(world, '#151832', -0.79 + s * 2.13, 0.075, -1.66, 0.55, 0.15, 1.66);
    }
  } else if (bar) {
    box(world, '#673546', 1.15, 0.45, -2.64, 10.3, 0.9, 0.8);
    box(world, '#311d33', 1.15, 0.98, -2.64, 10.6, 0.16, 1.1);
    box(world, strip, 1.15, 0.88, -2.07, 10.54, 0.05, 0.05);
    for (let i = 0; i < 11; i++) {
      const x = -3.45 + i * 0.97;
      const bottle = new T.Mesh(
        new T.CylinderGeometry(0.075, 0.09, 0.31, 12),
        new T.MeshPhongMaterial({ color: i % 2 ? '#25e6a6' : '#fd972c' }),
      );
      bottle.position.set(x, 1.22, -2.58);
      world.add(bottle);
      box(world, '#eadcb9', x, 1.25, -2.49, 0.148, 0.123, 0.01);
    }
  } else {
    box(world, '#38304c', 2.72, 0.51, -2.49, 5.6, 1.02, 1.11);
    box(world, '#b57757', 2.72, 1.06, -2.49, 5.76, 0.1, 1.21);
    box(world, strip, 2.72, 0.95, -1.923, 5.6, 0.041, 0.03);
  }
  const shade = new T.Mesh(
    new T.CircleGeometry(0.52, 28),
    new T.MeshBasicMaterial({ color: 0x100d27, transparent: true, opacity: 0.5 }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.scale.y = 0.56;
  world.add(shade);
  return (x: number) => {
    shade.position.set((x - 192) / 40, 0.012, 0);
    camera.position.x = (x - 192) * 0.0014;
    // Shift the lens rather than yawing the camera so the illustrated
    // character and the ground shadow stay aligned across the room.
    camera.setViewOffset(384, 216, -camera.position.x * 40, 0, 384, 216);
    view.draw();
  };
}
