import * as T from 'three';
import { heightAt, segmentAt, SEGMENT_LENGTH as step, type Track } from '../../race/track.ts';
import { SPRITE_METERS } from '../../race/projection.ts';
import { box, paint, type Stage } from './stage.ts';

// Tracks are authored as curvature, not closed polygons. Extend each end
// past the camera range so the lap seam is always outside the visible world.
export function route(track: Track) {
  const points: { x: number; z: number; a: number }[] = [];
  let x = 0,
    z = 0,
    a = 0;
  for (let d = -50; d <= track.length + 450; d += step) {
    points.push({ x, z, a });
    const turn = segmentAt(track, d).kappa * step;
    x += Math.sin(a + turn / 2) * step;
    z -= Math.cos(a + turn / 2) * step;
    a += turn;
  }
  return (d: number, lateral = 0) => {
    const n = (d + 50) / step,
      i = Math.floor(n),
      t = n - i;
    const p = points[i]!,
      q = points[i + 1]!;
    const yaw = T.MathUtils.lerp(p.a, q.a, t);
    return {
      x: T.MathUtils.lerp(p.x, q.x, t) + lateral * Math.cos(yaw),
      y: heightAt(track, d),
      z: T.MathUtils.lerp(p.z, q.z, t) + lateral * Math.sin(yaw),
      yaw,
    };
  };
}

function asphalt(night: boolean) {
  const map = paint(1024, 1024, (c) => {
    c.fillStyle = night ? '#322f49' : '#56566a';
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 28000; i++) {
      c.fillStyle = i % 2 ? '#ffffff13' : '#00000022';
      c.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 3);
    }
    for (let lane = 0; lane < 3; lane++)
      for (const dx of [-65, 65]) {
        const x = 512 + (lane - 1) * 302 + dx;
        const g = c.createLinearGradient(x - 44, 0, x + 44, 0);
        g.addColorStop(0, '#13152e00');
        g.addColorStop(0.5, '#13152e40');
        g.addColorStop(1, '#13152e00');
        c.fillStyle = g;
        c.fillRect(x - 44, 0, 88, 1024);
      }
    for (const s of [-1, 1]) {
      c.fillStyle = '#fff8df';
      c.fillRect(505 + s * 438, 0, 14, 1024);
      c.fillRect(506 + s * 151, 0, 12, 390);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#fff8e8' : '#ec3149';
        c.fillRect(s < 0 ? 0 : 967, i * 128, 57, 128);
      }
    }
  });
  map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

export function palm(parent: T.Object3D) {
  const trunk = new T.Mesh(
    new T.CylinderGeometry(0.12, 0.28, 7, 9),
    new T.MeshLambertMaterial({ color: 0xa36546 }),
  );
  trunk.position.set(0.31, 3.5, 0);
  trunk.rotation.z = -0.09;
  parent.add(trunk);
  const positions: number[] = [],
    colors: number[] = [];
  for (let i = 0; i < 15; i++) {
    const angle = i * 2.4,
      r = 2.3 + (i % 5) * 0.42;
    const tint = new T.Color(['#20934d', '#79bf38', '#34ad63'][i % 3]!);
    for (let j = 0; j < 10; j++) {
      const vertex = (t: number, s: number) => {
        const w = s * Math.sin(t * Math.PI) * 0.54;
        positions.push(
          0.62 + Math.sin(angle) * r * t + Math.cos(angle) * w,
          7 + Math.sin(t * Math.PI) * 1.26 - t * (i % 4) * 0.61 - Math.abs(w) * 0.63,
          Math.cos(angle) * r * t - Math.sin(angle) * w,
        );
        colors.push(tint.r, tint.g, tint.b);
      };
      for (const s of [-1, 1]) {
        vertex(j / 10, 0);
        vertex((j + 1) / 10, 0);
        vertex((j + 0.8) / 10, s);
        vertex(j / 10, 0);
        vertex((j + 0.8) / 10, s);
        vertex(j / 10, s);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  parent.add(
    new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })),
  );
}

export function course(view: Stage, track: Track, at: ReturnType<typeof route>) {
  const { world, night, texture } = view;
  const road = new T.MeshLambertMaterial({
    map: asphalt(night),
    side: T.DoubleSide,
    emissive: night ? 0x131329 : 0x111117,
  });
  const water = paint(512, 512, (c) => {
    c.fillStyle = night ? '#182754' : '#118fbc';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i++) {
      c.fillStyle = i % 3 ? '#b6ffff4c' : '#ffe4ac96';
      c.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 40, 1.5);
    }
  });
  water.wrapS = water.wrapT = T.RepeatWrapping;
  const sea = new T.MeshBasicMaterial({ map: water, side: T.DoubleSide });
  const base = new T.MeshBasicMaterial({ color: night ? 0x302854 : 0x319ac0 });
  const floor = new T.Mesh(new T.PlaneGeometry(1200, 1200), base);
  floor.rotation.x = -Math.PI / 2;
  world.add(floor);
  const shadow = new T.MeshBasicMaterial({
    color: 0x261544,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
  });
  const grit = paint(512, 512, (c) => {
    c.fillStyle = '#fafafa';
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 11000; i++) {
      c.fillStyle = i % 3 ? '#29193415' : '#43254b23';
      c.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 7, 2);
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = '#4425520a';
      c.fillRect(Math.random() * 512, 0, Math.random() * 65, 512);
    }
  });
  grit.wrapS = grit.wrapT = T.RepeatWrapping;
  const land = new Map<string, T.Material>();
  const blocks: { start: number; group: T.Group }[] = [];
  const palmTree = new T.Group();
  palm(palmTree);
  for (let start = -50; start < track.length + 350; start += 50) {
    const group = new T.Group();
    world.add(group);
    blocks.push({ start, group });
    const strips = new Map<T.Material, { pts: number[]; uv: number[] }>();
    for (let d = start; d < start + 50; d += step) {
      const seg = segmentAt(track, d);
      const strip = (m: T.Material, left: number, right: number, h: number, h2 = h) => {
        let s = strips.get(m);
        if (!s) {
          s = { pts: [], uv: [] };
          strips.set(m, s);
        }
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ] as const) {
          const dist = d + step * v,
            p = at(dist, u ? right : left);
          s.pts.push(p.x, p.y + (u ? h2 : h), p.z);
          s.uv.push(u * (m === sea ? 8 : 1), dist / 10);
        }
      };
      strip(road, -6.75, 6.75, 0);
      const kind = seg.theme;
      const grass = kind === 'forest' || kind === 'cliff' || kind === 'circuit';
      const tint =
        kind === 'snow'
          ? '#e9fcff'
          : grass
            ? '#71b453'
            : kind === 'desert'
              ? '#efb264'
              : kind === 'city' || kind === 'tunnel'
                ? '#575675'
                : '#e9c199';
      if (!land.has(tint))
        land.set(tint, new T.MeshLambertMaterial({ color: tint, map: grit, side: T.DoubleSide }));
      const verge = land.get(tint)!;
      for (const side of [-1, 1]) {
        const coast =
          kind === 'bridge' || (side < 0 && (kind === 'harbour' || kind === 'lighthouse'));
        strip(verge, side * 6.75, side * 11, 0);
        if (coast) {
          strip(sea, side * 11, side * 90, 0, -0.25);
          strip(verge, side * 10.7, side * 10.7, 0, 0.44);
        } else strip(verge, side * 11, side * 48, 0, grass ? 6 : 0);
        if (kind === 'tunnel') {
          strip(verge, side * 10, side * 10, 0, 8);
          strip(verge, 0, side * 10, 8);
        }
      }
      const place = (x: number) => {
        const p = at(d, x),
          node = new T.Group();
        node.position.set(p.x, p.y, p.z);
        node.rotation.y = -p.yaw;
        group.add(node);
        return node;
      };
      if (seg.index % 6 === 0 && ['desert', 'snow', 'forest', 'cliff'].includes(kind)) {
        const side = seg.index % 12 ? 1 : -1;
        const n = place(side * (26 + (seg.index % 10)));
        const snowy = kind === 'snow',
          arid = kind === 'desert';
        const height = (arid || snowy ? 11 : 6) + 6 * Math.sin(d);
        const rock = new T.Mesh(
          new T.CylinderGeometry(arid ? 6 : 1, 14, height, 7),
          new T.MeshLambertMaterial({
            color: snowy ? '#92badd' : arid ? '#c26541' : '#408463',
            flatShading: true,
          }),
        );
        rock.position.y = height / 2 - 1;
        n.add(rock);
        if (snowy || arid) {
          const cap = new T.Mesh(
            new T.CylinderGeometry(arid ? 6 : 1, arid ? 7.7 : 5.5, height * 0.32, 7),
            new T.MeshLambertMaterial({ color: snowy ? '#efffff' : '#f1a25c' }),
          );
          cap.position.y = height * 0.86 - 1;
          n.add(cap);
        }
      }
      if (seg.index === 0) {
        const n = place(0);
        for (let i = 0; i < 24; i++)
          for (let j = 0; j < 2; j++)
            box(
              n,
              (i + j) % 2 ? '#fafafa' : '#191725',
              i * 0.5 - 5.75,
              0.009,
              j * 0.5,
              0.5,
              0.01,
              0.5,
            );
      }
      if (kind === 'harbour' && seg.index % 9 === 0) {
        const shade = place(9);
        const cast = box(shade, shadow, 0, 0.024, 0, 9, 0.003, 0.31);
        cast.rotation.y = -0.55;
        for (let j = 0; j < 5; j++)
          box(shade, shadow, -3.8, 0.025, -2.28, 3.4, 0.003, 0.22).rotation.y = j * 0.63;
        const tree = palmTree.clone();
        tree.rotation.y = d;
        tree.scale.setScalar(0.8 + 0.29 * Math.sin(d));
        place(13).add(tree);
        const n = place(21);
        const h = 4 + (seg.index % 7);
        box(n, seg.index % 2 ? '#f0996e' : '#ffe5b8', 0, h / 2, 0, 10, h, 14);
        for (let k = 2; k < h; k += 2) box(n, '#307087', -5, k, 0, 0.12, 0.95, 12);
        box(n, '#ff6d53', 0, h, 0, 10.6, 0.45, 14.6);
      }
      for (const obj of seg.scenery) {
        const n = place(obj.x),
          { w, h } = SPRITE_METERS[obj.key]!;
        if (obj.key === 'palm') {
          n.add(palmTree.clone());
          continue;
        }
        if (obj.key === 'lamp') {
          box(n, shadow, -2.6, 0.021, -1.2, 5.7, 0.003, 0.115).rotation.y = -0.43;
          const s = Math.sign(obj.x);
          box(n, '#39445b', 0, 3.6, 0, 0.12, 7.2, 0.12);
          box(n, '#3c4257', -s * 0.75, 7.2, 0, 1.6, 0.14, 0.17);
          box(
            n,
            new T.MeshBasicMaterial({ color: 0xfff3ac }),
            -s * 1.16,
            7.11,
            0,
            0.91,
            0.09,
            0.24,
          );
          continue;
        }
        if (obj.key === 'rock' || obj.key === 'bush') {
          const rock = obj.key === 'rock';
          for (let j = -1; j <= 1; j++) {
            const stone = new T.Mesh(
              new T.DodecahedronGeometry(1),
              new T.MeshLambertMaterial({
                color: rock ? '#998476' : j === 0 ? '#529330' : '#268651',
                flatShading: true,
              }),
            );
            stone.position.set(j * w * 0.29, 0.19, 0);
            stone.scale.set(w * 0.34, h * (j === 0 ? 0.84 : 0.53), w * 0.39);
            stone.rotation.y = d + j;
            n.add(stone);
          }
          continue;
        }
        if (obj.key.startsWith('pine')) {
          const cast = box(n, shadow, 0, 0.023, 0, 5, 0.002, 2.56);
          cast.rotation.y = 0.45;
          n.scale.setScalar(0.96 + Math.cos(d) * 0.24);
          box(n, '#593c36', 0, 2, 0, 0.35, 4, 0.35);
          for (let i = 0; i < 3; i++) {
            const cone = new T.Mesh(
              new T.ConeGeometry(2.2 - i * 0.4, 4, 9),
              new T.MeshLambertMaterial({
                color: kind === 'snow' ? '#eafcff' : ['#126358', '#218564', '#359459'][i]!,
              }),
            );
            cone.position.y = 3 + i * 1.92;
            n.add(cone);
          }
          continue;
        }
        if (obj.key === 'barrier' || obj.key === 'snowbank' || obj.key === 'bollard') {
          box(
            n,
            obj.key === 'bollard' ? '#264262' : '#f5eadd',
            0,
            h * 0.4,
            0,
            0.45,
            h * 0.8,
            obj.key === 'bollard' ? 0.45 : w,
          );
          box(n, '#ff613e', 0, h * 0.72, 0, 0.47, 0.12, obj.key === 'bollard' ? 0.47 : w);
          continue;
        }
        const facade = [
          'tower',
          'apartments',
          'warehouse',
          'shops',
          'containers',
          'pit-building',
          'grandstand',
        ].includes(obj.key);
        const face = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({
            map: texture(obj.key),
            alphaTest: 0.35,
            side: T.DoubleSide,
            color: night ? 0xaba1e9 : 0xffffff,
          }),
        );
        face.position.y = h / 2;
        if (obj.flip && !facade && obj.key !== 'neon') face.scale.x = -1;
        n.add(face);
        if (facade) {
          n.rotation.y -= Math.sign(obj.x) * 1.29;
          box(n, '#516180', 0, h * 0.43, -3.06, w * 0.97, h * 0.86, 6);
        }
      }
    }
    for (const [mat, s] of strips) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(s.pts, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2));
      g.computeVertexNormals();
      group.add(new T.Mesh(g, mat));
    }
  }
  return (d: number, time: number) => {
    for (const b of blocks) b.group.visible = b.start + 50 > d - 16 && b.start < d + 310;
    water.offset.x = time * 0.026;
    const p = at(d);
    floor.position.set(p.x, p.y - 10, p.z);
  };
}
