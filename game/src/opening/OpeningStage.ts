import {
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { type Comfort, disposeTree, type Grade, painted, type Shot, type Textures } from './kit';
import { drawLetters, measureLetters } from './lettering';
import { CUES, shotAt, type ShotId } from './timeline';
import { campusShot } from './shots/campus';
import { corridorShot } from './shots/corridor';
import { darkShot } from './shots/dark';
import { descentShot } from './shots/descent';
import { deskShot } from './shots/desk';
import { hushShot } from './shots/hush';
import { noticeShot } from './shots/notice';
import { titleShot } from './shots/title';

/** Lines in the finished picture. Whole-number enlargement from here keeps the grain square. */
const PICTURE_LINES = 252;
const SIMPLE_LINES = 168;
const CARD_WIDTH = 1200;
const CARD_HEIGHT = 502;

const SCREEN_VERTEX = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const BLOOM_FRAGMENT = /* glsl */`
  uniform sampler2D source;
  uniform vec2 step;
  uniform float threshold;
  varying vec2 vUv;
  void main() {
    vec3 sum = vec3(0.0);
    float weights[5];
    weights[0] = 0.227; weights[1] = 0.194; weights[2] = 0.121; weights[3] = 0.054; weights[4] = 0.016;
    for (int i = -4; i <= 4; i++) {
      vec3 texel = min(texture2D(source, vUv + step * float(i)).rgb, vec3(12.0));
      if (threshold > 0.0) {
        float light = max(texel.r, max(texel.g, texel.b));
        texel *= max(0.0, light - threshold) / max(light, 0.0001);
      }
      sum += texel * weights[i < 0 ? -i : i];
    }
    gl_FragColor = vec4(sum, 1.0);
  }`;

const GRADE_FRAGMENT = /* glsl */`
  uniform sampler2D picture;
  uniform sampler2D bloomNear;
  uniform sampler2D bloomFar;
  uniform sampler2D card;
  uniform float cardMix;
  uniform vec2 cardFit;
  uniform vec2 resolution;
  uniform vec2 shake;
  uniform float time;
  uniform float exposure;
  uniform float fade;
  uniform float flash;
  uniform vec3 flashColor;
  uniform vec3 tint;
  uniform float bloom;
  uniform float split;
  uniform float grain;
  uniform float vignette;
  varying vec2 vUv;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float bayer(vec2 p) {
    vec2 a = mod(floor(p), 4.0);
    vec2 b = mod(a, 2.0);
    vec2 c = floor(a * 0.5);
    float low = b.x * 2.0 + b.y * 3.0 - 4.0 * b.x * b.y;
    float high = c.x * 2.0 + c.y * 3.0 - 4.0 * c.x * c.y;
    return (low * 4.0 + high + 0.5) / 16.0;
  }
  vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

  void main() {
    vec2 uv = vUv + shake;
    vec2 away = uv - 0.5;
    vec2 smear = away * dot(away, away) * split;
    // Seven taps from red to blue: an edge at rest, a streak at speed.
    vec3 light = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float at = float(i) / 3.0 - 1.0;
      vec3 band = max(vec3(0.0), 1.0 - abs(vec3(0.62, 0.0, -0.62) - at) * 1.05) * 0.6 + 0.16;
      light += min(texture2D(picture, uv + smear * at).rgb, vec3(24.0)) * band;
    }
    light /= vec3(2.68, 2.86, 2.68);
    light += (texture2D(bloomNear, uv).rgb * 0.6 + texture2D(bloomFar, uv).rgb * 0.9) * bloom;
    light = light * exposure * tint + flashColor * flash;
    float corner = 1.0 - vignette * smoothstep(0.18, 0.85, length(away * vec2(1.0, 0.86)) * 1.25);
    vec3 color = pow(film(light * corner), vec3(1.0 / 2.2));
    // Shadows lean toward cold ink, as the painted scenes do.
    float luma = dot(color, vec3(0.3, 0.59, 0.11));
    color = mix(color, color * vec3(0.9, 0.99, 1.1), 1.0 - smoothstep(0.0, 0.45, luma));

    vec2 cardUv = (vUv - 0.5) * cardFit + 0.5;
    vec4 letters = texture2D(card, cardUv);
    float inside = step(0.0, cardUv.x) * step(cardUv.x, 1.0) * step(0.0, cardUv.y) * step(cardUv.y, 1.0);
    color = mix(color, letters.rgb * inside + vec3(0.018, 0.02, 0.022) * (1.0 - inside), cardMix);

    color += (hash(gl_FragCoord.xy + floor(time * 18.0) * 7.13) - 0.5) * grain * (0.35 + 0.65 * (1.0 - luma));
    color *= 1.0 - fade;
    // The painted art resolves into a short ramp with an ordered dither; so does the film.
    float levels = 21.0;
    color = floor(color * levels + mix(0.5, bayer(gl_FragCoord.xy), 0.82)) / levels;
    gl_FragColor = vec4(color, 1.0);
  }`;

const NEUTRAL: Readonly<Grade> = {
  exposure: 1, fade: 0, flash: 0, flashColor: [1, 1, 1], tint: [1, 1, 1], bloom: 1, split: .02, grain: .045, vignette: .7, shake: 0, card: -1,
};

function letterCard(text: string): Texture {
  return painted(CARD_WIDTH, CARD_HEIGHT, (pen) => {
    pen.fillStyle = '#08090a';
    pen.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    const height = Math.min(230, 1010 / measureLetters(text) * 100);
    const width = measureLetters(text) * height / 100;
    const left = (CARD_WIDTH - width) / 2;
    const top = (CARD_HEIGHT - height) / 2;
    drawLetters(pen, text, left, top, height, '#f4f1ea');
    pen.fillStyle = '#d9232e';
    pen.fillRect(left, top + height + 26, width, 5);
    pen.fillRect(left, top + height + 36, width, 2);
  }, false);
}

export class OpeningStage {
  private readonly renderer: WebGLRenderer;
  private readonly picture = new WebGLRenderTarget(16, 16, { type: HalfFloatType, samples: 4 });
  private readonly bloom = Array.from({ length: 4 }, () => new WebGLRenderTarget(8, 8, { type: HalfFloatType, depthBuffer: false }));
  private readonly bloomMaterial: ShaderMaterial;
  private readonly gradeMaterial: ShaderMaterial;
  private readonly screenScene = new Scene();
  private readonly screen: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly screenCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly cards: Texture[];
  private readonly shots = new Map<ShotId, Shot>();
  private readonly builders: Readonly<Record<ShotId, () => Shot>>;
  private aspect = 2.39;
  private lines = PICTURE_LINES;

  constructor(canvas: HTMLCanvasElement, private readonly textures: Textures, public comfort: Comfort) {
    this.renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(1);
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.setClearColor(0x000000, 1);
    for (const target of [this.picture, ...this.bloom]) {
      target.texture.magFilter = LinearFilter;
      target.texture.minFilter = LinearFilter;
    }
    this.picture.texture.magFilter = NearestFilter;
    this.cards = CUES.cards.map(({ text }) => letterCard(text));
    this.bloomMaterial = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { source: { value: null }, step: { value: new Vector2() }, threshold: { value: 0 } },
      vertexShader: SCREEN_VERTEX,
      fragmentShader: BLOOM_FRAGMENT,
    });
    this.gradeMaterial = new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        picture: { value: this.picture.texture },
        bloomNear: { value: this.bloom[1].texture },
        bloomFar: { value: this.bloom[3].texture },
        card: { value: this.cards[0] },
        cardMix: { value: 0 },
        cardFit: { value: new Vector2(1, 1) },
        resolution: { value: new Vector2() },
        shake: { value: new Vector2() },
        time: { value: 0 },
        exposure: { value: 1 },
        fade: { value: 0 },
        flash: { value: 0 },
        flashColor: { value: new Vector3(1, 1, 1) },
        tint: { value: new Vector3(1, 1, 1) },
        bloom: { value: 1 },
        split: { value: 0 },
        grain: { value: 0 },
        vignette: { value: 0 },
      },
      vertexShader: SCREEN_VERTEX,
      fragmentShader: GRADE_FRAGMENT,
    });
    this.screen = new Mesh(new PlaneGeometry(2, 2), this.gradeMaterial);
    this.screen.frustumCulled = false;
    this.screenScene.add(this.screen);
    this.builders = {
      campus: () => campusShot(this.textures),
      desk: () => deskShot(this.textures),
      notice: () => noticeShot(this.textures),
      corridor: () => corridorShot(this.textures),
      dark: () => darkShot(this.textures),
      descent: () => descentShot(this.textures),
      hush: () => hushShot(),
      title: () => titleShot(this.textures),
    };
  }

  /** Builds and draws a shot once so its shaders and textures are ready before the cut to it. */
  warm(id: ShotId, time: number): void {
    this.shot(id);
    this.render(time);
  }

  /** Seconds to finish drawing a frame. Reading a pixel back makes the browser complete the work it would put off. */
  cost(time: number): number {
    const started = performance.now();
    this.render(time);
    const gl = this.renderer.getContext();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return (performance.now() - started) / 1000;
  }

  /** Trades detail for speed on a slow machine. True if there was detail left to trade. */
  simplify(): boolean {
    const changed = this.lines !== SIMPLE_LINES;
    this.lines = SIMPLE_LINES;
    return changed;
  }

  /** Fits whole enlarged pixels over a frame measured in device pixels. */
  resize(frameWidth: number, frameHeight: number): { width: number; height: number; scale: number } {
    const scale = Math.max(1, Math.round(frameHeight / this.lines));
    const width = Math.max(2, Math.ceil(frameWidth / scale));
    const height = Math.max(2, Math.ceil(frameHeight / scale));
    this.aspect = width / height;
    this.renderer.setSize(width, height, false);
    this.picture.setSize(width, height);
    this.bloom[0].setSize(width >> 1, height >> 1);
    this.bloom[1].setSize(width >> 1, height >> 1);
    this.bloom[2].setSize(width >> 3, height >> 3);
    this.bloom[3].setSize(width >> 3, height >> 3);
    this.gradeMaterial.uniforms.resolution.value.set(width, height);
    const fit = this.aspect / (CARD_WIDTH / CARD_HEIGHT);
    this.gradeMaterial.uniforms.cardFit.value.set(Math.max(1, fit), Math.max(1, 1 / fit));
    return { width, height, scale };
  }

  render(time: number): void {
    const shot = this.shot(shotAt(time).id);
    const grade: Grade = { ...NEUTRAL };
    shot.pose(time, grade, this.comfort, this.aspect);
    this.renderer.setRenderTarget(this.picture);
    this.renderer.render(shot.scene, shot.camera);
    this.blur(this.picture.texture, 0, 1, .82);
    this.blur(this.bloom[1].texture, 2, 3, 0);
    this.applyGrade(time, grade);
    this.screen.material = this.gradeMaterial;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.screenScene, this.screenCamera);
  }

  dispose(): void {
    this.shots.forEach((shot) => disposeTree(shot.scene));
    this.shots.clear();
    Object.values(this.textures).forEach((texture) => texture.dispose());
    this.cards.forEach((card) => card.dispose());
    [this.picture, ...this.bloom].forEach((target) => target.dispose());
    this.bloomMaterial.dispose();
    this.gradeMaterial.dispose();
    this.screen.geometry.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private shot(id: ShotId): Shot {
    let shot = this.shots.get(id);
    if (!shot) {
      shot = this.builders[id]();
      this.shots.set(id, shot);
    }
    return shot;
  }

  private blur(source: Texture, across: number, down: number, threshold: number): void {
    const { uniforms } = this.bloomMaterial;
    this.screen.material = this.bloomMaterial;
    const target = this.bloom[across];
    uniforms.source.value = source;
    uniforms.threshold.value = threshold;
    uniforms.step.value.set(1 / target.width, 0);
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.screenScene, this.screenCamera);
    uniforms.source.value = target.texture;
    uniforms.threshold.value = 0;
    uniforms.step.value.set(0, 1 / target.height);
    this.renderer.setRenderTarget(this.bloom[down]);
    this.renderer.render(this.screenScene, this.screenCamera);
  }

  private applyGrade(time: number, grade: Grade): void {
    const { uniforms } = this.gradeMaterial;
    const { motion, flashes, shake: shakes } = this.comfort;
    uniforms.time.value = time;
    uniforms.exposure.value = grade.exposure;
    uniforms.fade.value = Math.min(1, Math.max(0, grade.fade));
    uniforms.flash.value = flashes ? grade.flash : grade.flash * .2;
    uniforms.flashColor.value.set(...grade.flashColor);
    uniforms.tint.value.set(...grade.tint);
    uniforms.bloom.value = grade.bloom;
    uniforms.split.value = grade.split * motion;
    uniforms.grain.value = grade.grain;
    uniforms.vignette.value = grade.vignette;
    const shake = grade.shake * (shakes && motion >= 1 ? 1 : 0);
    uniforms.shake.value.set(
      Math.sin(time * 71.3) * Math.sin(time * 37.7) * shake * .012,
      Math.sin(time * 83.1 + 2) * Math.sin(time * 29.9) * shake * .018,
    );
    uniforms.cardMix.value = grade.card >= 0 ? 1 : 0;
    if (grade.card >= 0) uniforms.card.value = this.cards[grade.card];
  }
}
