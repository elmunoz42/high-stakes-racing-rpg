import type Phaser from 'phaser';
import * as T from 'three';
import { motor } from './car.ts';
import { box, stage } from './stage.ts';

export function showroom(scene: Phaser.Scene) {
  const view = stage(scene, 'night');
  if (!view) return;
  const { camera, world } = view;
  const car = motor('coupe', '#ff2347');
  world.add(car.root);
  const floor = new T.MeshPhongMaterial({ color: 0x343352, shininess: 15, specular: 0x7386b0 });
  box(world, floor, 0, -0.1, 0, 90, 0.2, 100);
  for (let i = -15; i <= 15; i++) {
    box(world, '#252242', 0, 0.002, i * 2, 80, 0.003, 0.018);
    box(world, '#252242', i * 2, 0.002, 0, 0.018, 0.003, 80);
  }
  for (let i = -13; i < 15; i++) {
    const color = i % 2 ? 0x14efff : 0xff2277;
    const neon = new T.MeshBasicMaterial({ color });
    box(world, '#181735', i * 4, 1, -12, 0.16, 2, 0.16);
    box(world, neon, i * 4, 1.8, -12, 3.98, 0.065, 0.08);
    box(world, neon, i * 4, 0.32, -12, 3.98, 0.1, 0.08);
  }
  for (const [x, col] of [
    [-3, 0xff1451],
    [3, 0x33dfff],
  ] as const) {
    const light = new T.PointLight(col, 42, 11);
    light.position.set(x, 1.5, -1);
    world.add(light);
  }
  camera.fov = 35;
  camera.updateProjectionMatrix();
  return (time: number) => {
    const a = 0.91 + 0.23 * Math.sin(time * 0.36);
    camera.position.set(
      6.65 * Math.sin(a),
      1.24 + 0.23 * Math.sin(time * 0.53),
      6.65 * Math.cos(a),
    );
    camera.lookAt(0.61, 1.32, -0.68);
    view.draw();
  };
}
