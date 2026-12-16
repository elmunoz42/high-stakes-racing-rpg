import { describe, expect, it } from 'vitest';
import { buildTrack, ROAD_HALF_WIDTH } from '../../race/track.ts';
import { TRACKS } from '../../race/tracks.ts';
import { route } from './course.ts';

describe.each(TRACKS)('US-007: $name 3D road', (def) => {
  const track = buildTrack(def),
    at = route(track);
  it('preserves the road width, elevation and direction through every section', () => {
    for (const s of track.segments) {
      const left = at(s.z, -ROAD_HALF_WIDTH),
        right = at(s.z, ROAD_HALF_WIDTH);
      expect(Math.hypot(right.x - left.x, right.z - left.z)).toBeCloseTo(2 * ROAD_HALF_WIDTH);
      expect(right.y).toBeCloseTo(s.y1);
      expect(at(s.z + 1).yaw - right.yaw).toBeCloseTo(s.kappa, 8);
    }
  });
  it('keeps the same geometry in camera space across the lap seam', () => {
    function relative(d: number, offset: number) {
      const p = at(d),
        q = at(d + offset, 3);
      const dx = q.x - p.x,
        dz = q.z - p.z;
      return [
        dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw),
        dz * Math.cos(p.yaw) - dx * Math.sin(p.yaw),
        q.y - p.y,
        q.yaw - p.yaw,
      ];
    }
    for (const offset of [-10, -1.4, 0, 4.3, 112, 295]) {
      const end = relative(track.length, offset);
      relative(0, offset).forEach((v, i) => expect(v).toBeCloseTo(end[i]!, 7));
    }
  });
});
