import * as T from 'three';
import type { Body } from '../art/cars.ts';
import { box, paint } from './stage.ts';

// Rounded cross sections, in metres. The nose points along negative Z.
export function motor(body: Body, color: string, driving = true) {
  const root = new T.Group();
  const hatch = body === 'hatch',
    open = body === 'roadster';
  const shell = new T.MeshPhongMaterial({
    color,
    shininess: 55,
    specular: 0xb89486,
    emissive: new T.Color(color).multiplyScalar(0.19),
    side: T.DoubleSide,
  });
  const trim = new T.MeshPhongMaterial({ color: 0x161927, shininess: 24 });
  const glass = new T.MeshPhongMaterial({
    color: 0x235281,
    specular: 0x6caacb,
    shininess: 16,
    side: T.DoubleSide,
  });
  const silver = new T.MeshPhongMaterial({ color: 0xbecad6, shininess: 60 });
  const lights = new T.MeshBasicMaterial({ color: 0xff3030 });
  function loft(rows: number[][], material: T.Material) {
    const pts: number[] = [],
      indices: number[] = [];
    for (const [i, row] of rows.entries()) {
      const [z = 0, w = 0, base = 0, top = 0] = row;
      for (const [u, v] of [
        [-1, 0],
        [-1, 0.63],
        [-0.94, 0.88],
        [-0.78, 0.985],
        [0, 1],
        [0.78, 0.985],
        [0.94, 0.88],
        [1, 0.63],
        [1, 0],
      ] as const)
        pts.push(u * w, base + v * (top - base), z);
      if (i)
        for (let j = 0; j < 8; j++) {
          const a = i * 9 + j;
          indices.push(a - 9, a, a + 1, a - 9, a + 1, a - 8);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    root.add(new T.Mesh(g, material));
  }
  loft(
    [
      [-2.12, 0.79, 0.23, 0.25],
      [-2.07, 0.88, 0.18, 0.62],
      [-1.74, 0.94, 0.17, 0.73],
      [-0.95, 0.96, 0.17, 0.84],
      [0.3, 0.93, 0.16, 0.81],
      [1.32, 0.99, 0.16, 0.88],
      [1.89, 0.96, 0.18, 0.86],
      [2.04, 0.89, 0.22, 0.77],
      [2.05, 0.88, 0.22, 0.23],
    ],
    shell,
  );
  const roof = hatch ? 1.43 : 1.27;
  if (!open) {
    loft(
      [
        [-1.21, 0.82, 0.74, 0.76],
        [-0.42, 0.71, 0.76, roof],
        [0.56, 0.71, 0.76, roof],
        [hatch ? 1.39 : 0.88, 0.72, 0.76, roof - 0.045],
        [hatch ? 1.78 : 1.61, 0.85, 0.76, 0.84],
      ],
      glass,
    );
    loft(
      [
        [-0.46, 0.71, roof - 0.065, roof],
        [0.08, 0.72, roof - 0.07, roof + 0.045],
        [hatch ? 1.37 : 0.88, 0.72, roof - 0.08, roof],
      ],
      shell,
    );
  } else {
    box(root, trim, 0, 0.8, 0.06, 1.44, 0.075, 1.72);
    box(root, glass, 0, 1.045, -0.75, 1.52, 0.52, 0.045).rotation.x = 0.62;
    box(root, trim, 0, 1.26, -0.6, 1.59, 0.046, 0.06);
  }
  if (open && driving) {
    const helmet = new T.Mesh(
      new T.SphereGeometry(0.197, 20, 14),
      new T.MeshPhongMaterial({ color: '#ffeabe' }),
    );
    helmet.position.set(-0.39, 1.19, 0.265);
    root.add(helmet);
    box(root, trim, -0.39, 1.205, 0.26, 0.398, 0.068, 0.197);
    box(root, shell, 0, 0.898, 1.71, 1.65, 0.055, 0.22);
  }
  const plate = paint(256, 80, (c) => {
    c.fillStyle = '#ffe790';
    c.fillRect(0, 0, 256, 80);
    c.fillStyle = '#171b39';
    c.font = 'italic 900 57px sans-serif';
    c.textAlign = 'center';
    c.fillText('STAKES', 128, 62);
  });
  box(root, trim, 0, 0.538, 2.054, 0.53, 0.195, 0.032);
  box(root, new T.MeshBasicMaterial({ map: plate }), 0, 0.538, 2.076, 0.477, 0.148, 0.02);
  box(root, trim, 0, 0.275, 2.027, 1.73, 0.14, 0.08);
  box(root, shell, 0, 0.407, 2.05, 1.75, 0.077, 0.064);
  box(root, trim, 0, 0.652, 2.045, 1.71, 0.202, 0.053);
  box(root, trim, 0, 0.36, -2.12, 1.3, 0.18, 0.05);
  const wheels: T.Group[] = [];
  for (const s of [-1, 1]) {
    if (open) {
      box(root, trim, s * 0.399, 0.96, 0.52, 0.51, 0.4, 0.2);
      box(root, trim, s * 0.399, 1.172, 0.53, 0.31, 0.18, 0.16);
      box(root, trim, s * 0.76, 1.04, -0.75, 0.05, 0.56, 0.055).rotation.x = 0.62;
    } else {
      box(root, shell, s * 0.704, 1.04, 0.27, 0.046, 0.49, 0.08);
      box(
        root,
        shell,
        s * 0.73,
        1.04,
        hatch ? 1.54 : 1.23,
        0.088,
        0.09,
        hatch ? 0.69 : 0.92,
      ).rotation.x = hatch ? 0.97 : 0.53;
    }
    box(root, shell, s * 1.005, 0.887, -0.64, 0.224, 0.11, 0.15);
    box(root, trim, s * 1.01, 0.89, -0.559, 0.161, 0.07, 0.02);
    box(root, trim, s * 0.94, 0.205, 0, 0.07, 0.11, 2.35);
    for (const z of [-1.34, 1.34]) {
      const wheel = new T.Group();
      wheel.position.set(s * 0.915, 0.332, z);
      root.add(wheel);
      wheels.push(wheel);
      for (const [r, d, m] of [
        [0.335, 0.238, trim],
        [0.236, 0.244, silver],
        [0.192, 0.251, trim],
        [0.081, 0.27, silver],
      ] as const) {
        const a = new T.Mesh(new T.CylinderGeometry(r, r, d, 24), m);
        a.rotation.z = Math.PI / 2;
        wheel.add(a);
      }
      for (let k = 0; k < 5; k++)
        box(wheel, silver, s * 0.13, 0, 0, 0.023, 0.423, 0.034).rotation.x = (k * Math.PI) / 5;
    }
    box(
      root,
      new T.MeshBasicMaterial({ color: 0xfffed2 }),
      s * 0.605,
      0.535,
      -2.09,
      0.44,
      0.114,
      0.04,
    );
    for (const x of [0.465, 0.703]) {
      const lens = new T.Mesh(new T.CylinderGeometry(0.084, 0.084, 0.04, 20), lights);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(s * x, 0.654, 2.087);
      root.add(lens);
      if (hatch) lens.scale.x = 1.34;
      box(
        root,
        new T.MeshBasicMaterial({ color: 0xffbd77 }),
        s * x,
        0.679,
        2.11,
        0.104,
        0.021,
        0.015,
      );
    }
    const pipe = new T.Mesh(new T.CylinderGeometry(0.069, 0.069, 0.18, 16), silver);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(s * 0.642, 0.21, 2.055);
    root.add(pipe);
    const hole = new T.Mesh(new T.CircleGeometry(0.052, 16), trim);
    hole.position.set(s * 0.642, 0.21, 2.148);
    root.add(hole);
    if (!open) box(root, trim, s * 0.592, 0.926, 1.807, 0.055, 0.24, 0.1);
  }
  if (!open) box(root, shell, 0, 1.055, 1.83, 1.84, 0.066, 0.21);
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 30, 64, 64, 64);
    g.addColorStop(0, '#080821ee');
    g.addColorStop(1, '#08082100');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.4, 6.3),
    new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  root.add(shadow);
  return {
    root,
    update(z: number, brake: boolean) {
      for (const w of wheels) w.rotation.x = -z / 0.335;
      lights.color.set(brake ? 0xffb7a0 : 0xff1926);
    },
  };
}
