import * as T from 'three';
import type Phaser from 'phaser';
import type { RaceSim } from '../../race/sim.ts';
import type { LookId } from '../../race/track.ts';
import { stage } from './stage.ts';
import { motor } from './car.ts';
import { course, route } from './course.ts';

export function chase(scene: Phaser.Scene, sim: RaceSim, look: LookId) {
  const view = stage(scene, look);
  if (!view) return;
  const { world, camera, night } = view;
  const at = route(sim.track),
    road = course(view, sim.track, at);
  const cars = sim.cars.map((c) => {
    const car = motor(c.body, c.color);
    world.add(car.root);
    if (night && c.isPlayer) {
      const beam = new T.SpotLight(0xfff0bb, 430, 35, 0.38, 0.9, 1);
      beam.position.set(0, 0.81, -2);
      beam.target.position.set(0, 0, -14);
      car.root.add(beam, beam.target);
    }
    return { c, car };
  });
  const player = cars.find((a) => a.c.isPlayer)!;
  const length = sim.track.length;
  const lapTurn = at(length).yaw - at(0).yaw;
  let boost = 0;
  return (time: number, dt: number, rough: number) => {
    const p = player.c,
      d = T.MathUtils.euclideanModulo(p.z, length);
    // Counter the reset of the local track frame on crossing the stripe.
    view.sky.rotation.y = (Math.floor(p.z / length) + 1) * lapTurn;
    road(d, time);
    for (const { car, c } of cars) {
      const gap = T.MathUtils.euclideanModulo(c.z - p.z + 15, length) - 15;
      car.root.visible = gap < 295 && gap > -5.2 && (gap >= -2.2 || Math.abs(p.x - c.x) > 1.8);
      if (!car.root.visible) continue;
      const pos = at(d + gap, c.x);
      car.root.position.set(pos.x, pos.y + 0.025, pos.z);
      car.root.rotation.set(
        Math.atan((at(d + gap + 2).y - at(d + gap - 2).y) / 4),
        -pos.yaw - c.steerVisual * 0.32,
        c.steerVisual * 0.034,
        'YXZ',
      );
      car.update(c.z, c.braking);
    }
    const speed = Math.min(p.v / p.perf.topSpeed, 1);
    boost += ((p.nitroT > 0 ? 1 : 0) - boost) * Math.min(1, dt * 7);
    const pos = at(d, p.x),
      a = pos.yaw;
    const dist = 7.12 - 0.35 * speed;
    const sway = p.steerVisual * 0.39;
    camera.position.set(
      pos.x - Math.sin(a) * dist + Math.cos(a) * sway,
      at(d - dist).y + 2.39 - 0.26 * speed + rough * 0.024 * Math.sin(time * 51),
      pos.z + Math.cos(a) * dist + Math.sin(a) * sway,
    );
    camera.rotation.set(
      Math.atan((at(d + 10).y - at(d - dist).y) / (10 + dist)) - 0.127,
      -a - 0.034 * p.steerVisual,
      p.steerVisual * 0.025,
      'YXZ',
    );
    camera.fov = 46 + speed * 6 + boost * 7;
    camera.updateProjectionMatrix();
    view.draw();
    const rear = new T.Vector3(0, 0.03, 2)
      .applyMatrix4(player.car.root.matrixWorld)
      .project(camera);
    return { x: 192 * (1 + rear.x), y: 108 * (1 - rear.y), w: (166 * 46) / camera.fov, h: 52 };
  };
}
