import { PerspectiveCamera, Scene } from 'three';
import type { Shot } from '../kit';

/** Nothing at all. The caption and the missing sound carry it. */
export function hushShot(): Shot {
  return {
    scene: new Scene(),
    camera: new PerspectiveCamera(),
    pose: (_time, grade) => { grade.grain = .03; },
  };
}
