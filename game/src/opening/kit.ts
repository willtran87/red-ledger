import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  CanvasTexture,
  type Color,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NearestFilter,
  type Object3D,
  type PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  type Scene,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { runtimeUrl } from '../game/AssetCatalog';

export { sequence } from './sequence';

export interface Comfort {
  /** 1 for full camera work, lower when the player asked for less motion. */
  readonly motion: number;
  readonly flashes: boolean;
  readonly shake: boolean;
}

/** What a shot hands to the grade for one frame. */
export interface Grade {
  exposure: number;
  fade: number;
  flash: number;
  flashColor: readonly [number, number, number];
  tint: readonly [number, number, number];
  bloom: number;
  split: number;
  grain: number;
  vignette: number;
  shake: number;
  /** Type set full frame over the picture, as a texture index chosen by the stage. */
  card: number;
}

export interface Shot {
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
  /** Draws nothing itself: poses the scene for an absolute time and adjusts the grade. */
  pose(time: number, grade: Grade, comfort: Comfort, aspect: number): void;
}

const TEXTURES = {
  drywall: 'textures/walls/office-drywall-gray/texture_office-drywall-gray_clean_00.png',
  corridorWall: 'textures/walls/office-drywall-white/texture_office-drywall-white_clean_00.png',
  concrete: 'textures/walls/concrete-interior/texture_concrete-interior_clean_00.png',
  acoustic: 'textures/walls/acoustic-panel/texture_acoustic-panel_clean_00.png',
  steel: 'textures/walls/industrial-steel/texture_industrial-steel_clean_00.png',
  corrugated: 'textures/walls/corrugated-metal/texture_corrugated-metal_clean_00.png',
  paper: 'textures/walls/paper-stack/texture_paper-stack_clean_00.png',
  bone: 'textures/walls/bone-paper/texture_bone-paper_clean_00.png',
  brass: 'textures/walls/brass-calculator/texture_brass-calculator_clean_00.png',
  vault: 'textures/walls/reserve-vault/texture_reserve-vault_clean_00.png',
  archive: 'textures/walls/archive-cardboard/texture_archive-cardboard_clean_00.png',
  carpet: 'textures/flats/commercial-carpet-charcoal/texture_commercial-carpet-charcoal_clean_00.png',
  asphalt: 'textures/flats/toner-sludge/texture_toner-sludge_clean_00.png',
  plate: 'textures/flats/loading-plate/texture_loading-plate_clean_00.png',
  wax: 'textures/flats/red-wax/texture_red-wax_clean_00.png',
  doorOffice: 'textures/doors/office-standard/door_office-standard_closed.png',
  doorArchive: 'textures/doors/archive-red/door_archive-red_locked.png',
  warden: 'enemies/desk-warden/enemy_desk-warden_idle_F_01_v01.png',
  officer: 'enemies/denial-officer/enemy_denial-officer_idle_F_01_v01.png',
  counsel: 'enemies/bad-faith-counsel/enemy_bad-faith-counsel_idle_F_01_v01.png',
  apparition: 'enemies/fraud-apparition/enemy_fraud-apparition_idle_F_01_v01.png',
  clerk: 'enemies/ember-clerk/enemy_ember-clerk_idle_F_01_v01.png',
  subrogator: 'enemies/subrogator/enemy_subrogator_idle_F_01_v01.png',
  engine: 'bosses/uninsurable/boss_uninsurable_sealed_F_01_v01.png',
  title: 'ui/title-screen.png',
  letters: 'fonts/ledger-small.png',
} as const;

export type TextureName = keyof typeof TEXTURES;
export type Textures = Readonly<Record<TextureName, Texture>>;

export async function loadTextures(): Promise<Textures> {
  const loader = new TextureLoader();
  const entries = await Promise.all((Object.entries(TEXTURES) as [TextureName, string][]).map(async ([name, path]) => {
    const texture = await loader.loadAsync(runtimeUrl(`public_runtime/${path}`));
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.magFilter = NearestFilter;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = 4;
    return [name, texture] as const;
  }));
  return Object.fromEntries(entries) as Record<TextureName, Texture>;
}

/** Slow handheld drift: never repeats within the opening and never jumps. */
export const drift = (time: number, seed: number): number => (
  Math.sin(time * .53 + seed * 1.7) * .5 + Math.sin(time * 1.13 + seed * 4.1) * .3 + Math.sin(time * 2.27 + seed * 9.3) * .2
);

/** Box whose texture keeps a constant world size on every face. */
export function tiledBox(width: number, height: number, depth: number, unit = 2): BoxGeometry {
  const geometry = new BoxGeometry(width, height, depth);
  const uv = geometry.getAttribute('uv') as BufferAttribute;
  const faces: [number, number][] = [
    [depth, height], [depth, height], [width, depth], [width, depth], [width, height], [width, height],
  ];
  faces.forEach(([u, v], face) => {
    for (let corner = 0; corner < 4; corner += 1) {
      const index = face * 4 + corner;
      uv.setXY(index, uv.getX(index) * u / unit, uv.getY(index) * v / unit);
    }
  });
  return geometry;
}

export function tiledPlane(width: number, height: number, unit = 2): PlaneGeometry {
  const geometry = new PlaneGeometry(width, height);
  const uv = geometry.getAttribute('uv') as BufferAttribute;
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, uv.getX(index) * width / unit, uv.getY(index) * height / unit);
  return geometry;
}

export const surface = (map: Texture | undefined, color: number | Color, emissive = 0x000000): MeshLambertMaterial => (
  new MeshLambertMaterial({ map: map ?? null, color, emissive })
);

export function place<T extends Object3D>(parent: Object3D, child: T, x = 0, y = 0, z = 0): T {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

export function block(
  parent: Object3D, material: MeshLambertMaterial | MeshBasicMaterial,
  size: readonly [number, number, number], at: readonly [number, number, number], unit = 2,
): Mesh {
  return place(parent, new Mesh(tiledBox(...size, unit), material), ...at);
}

/** Flat figure cut from one of the game's creatures. */
export function figure(texture: Texture, height: number, color: number, lit = false): Mesh<PlaneGeometry, MeshBasicMaterial | MeshLambertMaterial> {
  const image = texture.image as { width: number; height: number };
  const geometry = new PlaneGeometry(height * image.width / image.height, height);
  geometry.translate(0, height / 2, 0);
  const options = { map: texture, color, alphaTest: .5, side: DoubleSide };
  return new Mesh(geometry, lit ? new MeshLambertMaterial(options) : new MeshBasicMaterial(options));
}

const HALO_VERTEX = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    center.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    gl_Position = projectionMatrix * center;
  }`;

/** Light scattering in wet or dusty air around a source. Always faces the lens. */
export function halo(color: Color, size: number, strength = 1): Mesh<PlaneGeometry, ShaderMaterial> {
  return new Mesh(new PlaneGeometry(size, size), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { color: { value: color }, strength: { value: strength } },
    vertexShader: HALO_VERTEX,
    fragmentShader: /* glsl */`
      uniform vec3 color;
      uniform float strength;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 2.6) + 0.5 * pow(max(0.0, 1.0 - d * 3.0), 2.0);
        gl_FragColor = vec4(color * glow * strength, 1.0);
      }`,
  }));
}

/** A shaft of light: an open cone that is brightest at its source and along its axis. */
export function lightCone(color: Color, strength: number): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    uniforms: { color: { value: color }, strength: { value: strength }, time: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 color;
      uniform float strength;
      uniform float time;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vView;
      void main() {
        float facing = pow(clamp(abs(dot(normalize(vNormalView), normalize(vView))), 0.0001, 1.0), 1.6);
        float fall = pow(clamp(vUv.y, 0.0, 1.0), 1.7);
        float dust = 0.85 + 0.15 * sin(vUv.x * 40.0 + time * 0.7 + vUv.y * 9.0);
        gl_FragColor = vec4(color * strength * facing * fall * dust, 1.0);
      }`,
  });
}

export interface WetFloor {
  readonly mesh: Reflector;
  readonly uniforms: Record<string, { value: unknown }>;
}

/**
 * A film of reflection laid over an ordinary lit floor. `ripple` breaks it up as rain does;
 * at 0 it behaves like polished vinyl.
 */
export function wetFloor(width: number, depth: number, options: { ripple: number; strength: number; tone: number; puddles: number }): WetFloor {
  const mesh = new Reflector(new PlaneGeometry(width, depth), {
    textureWidth: 480,
    textureHeight: 240,
    multisample: 0,
    clipBias: .001,
    shader: {
      name: 'OpeningWetFloor',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        time: { value: 0 },
        ripple: { value: options.ripple },
        strength: { value: options.strength },
        puddles: { value: options.puddles },
      },
      vertexShader: /* glsl */`
        uniform mat4 textureMatrix;
        varying vec4 vProjected;
        varying vec3 vWorld;
        void main() {
          vProjected = textureMatrix * vec4(position, 1.0);
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 color;
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float ripple;
        uniform float strength;
        uniform float puddles;
        varying vec4 vProjected;
        varying vec3 vWorld;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        vec2 drops(vec2 p) {
          vec2 push = vec2(0.0);
          for (int layer = 0; layer < 2; layer++) {
            vec2 q = p * (1.6 + float(layer) * 1.3) + float(layer) * 17.0;
            vec2 cell = floor(q);
            float beat = time * (0.9 + 0.5 * hash(cell)) + hash(cell + 3.0) * 7.0;
            float age = fract(beat);
            vec2 center = vec2(hash(cell + floor(beat)), hash(cell + floor(beat) + 9.0)) * 0.6 + 0.2;
            vec2 away = fract(q) - center;
            float d = length(away);
            float ring = sin((d - age * 0.5) * 48.0) * smoothstep(0.09, 0.0, abs(d - age * 0.5)) * (1.0 - age);
            push += normalize(away + 0.0001) * ring;
          }
          return push;
        }
        void main() {
          vec3 toEye = cameraPosition - vWorld;
          float distance = length(toEye);
          float grazing = 1.0 - max(0.0, toEye.y / distance);
          float fresnel = 0.05 + 0.95 * pow(grazing, 3.0);
          vec2 uv = vProjected.xy / vProjected.w;
          float grit = noise(vWorld.xz * 5.0) - 0.5;
          vec2 push = vec2(grit * 0.006, (noise(vWorld.xz * 2.3 + 8.0) - 0.5) * 0.02);
          push += drops(vWorld.xz) * ripple * 0.03 / (1.0 + distance * 0.12);
          vec3 mirrored = vec3(0.0);
          float weight = 0.0;
          for (int i = -3; i <= 3; i++) {
            float w = 1.0 - abs(float(i)) * 0.22;
            mirrored += texture2D(tDiffuse, uv + push + vec2(0.0, float(i) * 0.0065)).rgb * w;
            weight += w;
          }
          mirrored /= weight;
          float pool = mix(1.0, smoothstep(0.32, 0.62, noise(vWorld.xz * 0.42) * 0.7 + noise(vWorld.xz * 1.7) * 0.3), puddles);
          gl_FragColor = vec4(mirrored * color * fresnel * strength * (0.22 + 0.78 * pool), 1.0);
        }`,
    },
    color: options.tone,
  });
  const material = mesh.material as ShaderMaterial;
  material.transparent = true;
  material.depthWrite = false;
  material.blending = AdditiveBlending;
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, uniforms: material.uniforms };
}

/** Draws a texture on a canvas once; used for signs, dials, and screens. */
export function painted(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void, crisp = true): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('A 2D canvas is unavailable');
  paint(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = crisp ? NearestFilter : LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  return texture;
}

/** The company's shelter seal: three offset roof panels over a square. */
export function paintSeal(context: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  const unit = size / 16;
  context.fillStyle = color;
  [0, 1, 2].forEach((panel) => {
    const left = x + (1 + panel * 4.5) * unit;
    context.beginPath();
    context.moveTo(left, y + 6.5 * unit);
    context.lineTo(left + 3 * unit, y + unit);
    context.lineTo(left + 6 * unit, y + unit);
    context.lineTo(left + 3.4 * unit, y + 6.5 * unit);
    context.fill();
  });
  context.fillRect(x + 2.5 * unit, y + 8 * unit, 11 * unit, 7 * unit);
  context.clearRect(x + 4.5 * unit, y + 9.6 * unit, 7 * unit, 3.6 * unit);
}

/** Keeps the framed width readable when the window is narrower than the film frame. */
export function fitLens(camera: PerspectiveCamera, fov: number, aspect: number, designed = 2.39): void {
  const designedHalf = Math.tan(fov * Math.PI / 360) * designed;
  const kept = aspect >= designed ? designedHalf / designed : designedHalf * .62 / aspect;
  const half = Math.max(designedHalf / designed, Math.min(kept, Math.tan(38 * Math.PI / 180)));
  camera.fov = Math.atan(half) * 360 / Math.PI;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}

export function disposeTree(root: Object3D): void {
  root.traverse((node) => {
    const mesh = node as Mesh & { dispose?: () => void };
    (mesh.geometry as BufferGeometry | undefined)?.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    materials.forEach((material) => {
      const map = (material as MeshBasicMaterial).map;
      map?.dispose();
      material.dispose();
    });
    if (typeof mesh.dispose === 'function') mesh.dispose();
  });
}
