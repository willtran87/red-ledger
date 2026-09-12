import { Color, Group, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { ENEMIES } from './definitions';
import type { World } from './World';

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vColor;
  void main() {
    vUv = uv;
    vColor = instanceColor;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

/** Floor cues share two draw calls, including dynamically spawned actors and loot. */
export class GroundCues {
  readonly shadows = this.batch('contact-shadows', 256, false);
  readonly rewards = this.batch('reward-rings', 96, true);
  private readonly matrix = new Matrix4();
  private readonly scale = new Matrix4();
  private readonly color = new Color();
  private readonly floorProbe = new Vector3();

  constructor(root: Group) {
    root.add(this.shadows, this.rewards);
  }

  private batch(name: string, capacity: number, ring: boolean): InstancedMesh {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vColor;
        void main() {
          float r = length(vUv * 2.0 - 1.0);
          float alpha = ${ring
    ? '(smoothstep(0.64, 0.76, r) - smoothstep(0.83, 0.98, r)) * 0.65'
    : '(1.0 - smoothstep(0.05, 1.0, r)) * 0.32'};
          if (alpha < 0.005) discard;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      toneMapped: false,
    });
    const mesh = new InstancedMesh(new PlaneGeometry(2, 2), material, capacity);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.count = 0;
    // Allocate the color buffer before the first render/shader compilation.
    mesh.setColorAt(0, new Color(0));
    return mesh;
  }

  private place(batch: InstancedMesh, world: World, position: Vector3, radius: number, color: number): void {
    if (batch.count >= batch.instanceMatrix.count) return;
    this.floorProbe.copy(position);
    this.matrix.makeRotationX(-Math.PI / 2);
    this.matrix.multiply(this.scale.makeScale(radius, radius, 1));
    this.matrix.setPosition(position.x, world.floorHeightAt(this.floorProbe) + .018, position.z);
    batch.setMatrixAt(batch.count, this.matrix);
    batch.setColorAt(batch.count, this.color.setHex(color));
    batch.count += 1;
  }

  update(world: World): void {
    this.shadows.count = 0;
    this.rewards.count = 0;
    for (const actor of world.actors) {
      if (!actor.sprite.visible || actor.phaseLocked || actor.dead || actor.sprite.material.opacity < .5) continue;
      this.place(this.shadows, world, actor.sprite.position, Math.min(.8, ENEMIES[actor.id].radius * 1.25), 0x08090a);
    }
    for (const pickup of world.pickups) {
      if (!pickup.sprite.visible || pickup.collected || pickup.phaseLocked) continue;
      this.place(this.shadows, world, pickup.sprite.position, .34, 0x08090a);
      if (pickup.kind === 'credential') {
        const tint = pickup.id === 'red' ? 0xff6571 : pickup.id === 'yellow' ? 0xffdf79 : 0x69e4eb;
        this.place(this.rewards, world, pickup.sprite.position, .52, tint);
      } else if (pickup.kind === 'weapon') {
        this.place(this.rewards, world, pickup.sprite.position, .46, 0xffdf79);
      }
    }
    for (const batch of [this.shadows, this.rewards]) {
      batch.visible = batch.count > 0;
      batch.instanceMatrix.needsUpdate = true;
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
    }
  }
}
