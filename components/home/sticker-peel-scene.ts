import {
  BackSide, BufferAttribute, Color, DoubleSide, FrontSide, Group, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, SRGBColorSpace, type Texture, TextureLoader, WebGLRenderer
} from "three";

export type PeelScene = {
  setPeel: (amount: number, immediate?: boolean) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  frame: HTMLElement;
  stage: HTMLElement;
  image: string;
  aspect: number;
  signal: AbortSignal;
  onContextLost: () => void;
};

const NORMAL_X = 0.79;
const NORMAL_Y = -Math.sqrt(1 - NORMAL_X ** 2);
const MAX_ANGLE = Math.PI * 0.86;

export async function createPeelScene({
  canvas, frame, stage, image, aspect, signal, onContextLost
}: Options): Promise<PeelScene> {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power"
  });
  if (!context) throw new Error("WebGL 2 is unavailable");

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);

  const loadLost = () => renderer.dispose();
  canvas.addEventListener("webglcontextlost", loadLost, { once: true });
  const releaseRenderer = () => {
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  };
  let texture: Texture;
  try {
    texture = await new TextureLoader().loadAsync(image);
  } catch (error) {
    canvas.removeEventListener("webglcontextlost", loadLost);
    releaseRenderer();
    throw error;
  }
  canvas.removeEventListener("webglcontextlost", loadLost);
  if (signal.aborted || context.isContextLost()) {
    texture.dispose();
    releaseRenderer();
    throw new Error("The sticker preview was interrupted");
  }
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene();
  const sticker = new Group();
  const camera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 20);
  camera.position.z = 10;
  const geometry = new PlaneGeometry(1, aspect, 56, 48);
  const position = geometry.attributes.position as BufferAttribute;
  const flat = new Float32Array(position.array);
  const angles = new BufferAttribute(new Float32Array(position.count), 1);
  geometry.setAttribute("curlAngle", angles);

  function makeMaterial(back: boolean) {
    const material = new MeshBasicMaterial({
      map: texture, side: back ? BackSide : FrontSide, alphaTest: 0.35, alphaToCoverage: true
    });
    // Both sides share the same alpha mask, so the liner follows the real die cut.
    material.onBeforeCompile = (shader) => {
      shader.uniforms.paperColor = { value: new Color("#efe6d3") };
      shader.vertexShader = `attribute float curlAngle; varying float vCurlAngle;\n${shader.vertexShader}`
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCurlAngle = curlAngle;");
      shader.fragmentShader = `varying float vCurlAngle; uniform vec3 paperColor;\n${shader.fragmentShader}`
        .replace("#include <map_fragment>", `#include <map_fragment>
          ${back
            ? "diffuseColor.rgb = paperColor * (0.74 + 0.24 * abs(cos(vCurlAngle)));"
            : "diffuseColor.rgb *= 1.0 - 0.06 * sin(vCurlAngle);"}`);
    };
    material.customProgramCacheKey = () => back ? "sticker-liner" : "sticker-print";
    return material;
  }

  const front = makeMaterial(false);
  const back = makeMaterial(true);
  for (const material of [front, back]) {
    const surface = new Mesh(geometry, material);
    surface.frustumCulled = false;
    sticker.add(surface);
  }
  const shadow = new MeshBasicMaterial({
    map: texture,
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    opacity: 0.24
  });
  shadow.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying float vLift;\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vLift = transformed.z;
        transformed.xy += vec2(0.025, -0.04) + vec2(0.18, -0.29) * vLift;
        transformed.z = -0.015;`);
    shader.fragmentShader = `varying float vLift;\n${shader.fragmentShader}`
      .replace("#include <map_fragment>", `#include <map_fragment>
        diffuseColor.rgb = vec3(0.04, 0.025, 0.05);
        diffuseColor.a *= 1.0 - 0.70 * smoothstep(0.0, 0.34, vLift);`);
  };
  // Render both projected faces in a single pass. Only the curl changes direction.
  shadow.forceSinglePass = true;
  const shadowMesh = new Mesh(geometry, shadow);
  shadowMesh.frustumCulled = false;
  sticker.add(shadowMesh);
  scene.add(sticker);

  let disposed = false;
  let amount = 0;
  let target = 0;
  let animation = 0;
  let lastFrame = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const corner = (NORMAL_X - NORMAL_Y * aspect) / 2;

  function render() {
    if (disposed) return;
    // The crease travels inward from the bottom-right corner. Beyond the
    // circular section the paper continues along the tangent at the same length.
    const crease = corner + 0.015 - amount * 0.63;
    const radius = 0.151 - amount * 0.024;
    for (let i = 0; i < position.count; i++) {
      const x = flat[i * 3];
      const y = flat[i * 3 + 1];
      const distance = Math.max(0, x * NORMAL_X + y * NORMAL_Y - crease);
      const angle = Math.min(distance / radius, MAX_ANGLE);
      const remainder = Math.max(0, distance - radius * MAX_ANGLE);
      const along = radius * Math.sin(angle) + remainder * Math.cos(angle);
      const height = radius * (1 - Math.cos(angle)) + remainder * Math.sin(angle);
      position.setXYZ(i, x + (along - distance) * NORMAL_X, y + (along - distance) * NORMAL_Y, height);
      angles.setX(i, angle);
    }
    position.needsUpdate = true;
    angles.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function resize() {
    if (disposed) return;
    const width = stage.offsetWidth;
    const height = stage.offsetHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.top = height / width / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    sticker.scale.setScalar(frame.offsetWidth / width);
    sticker.position.set(frame.offsetLeft / width - 0.5, (height / 2 - frame.offsetTop) / width, 0);
    sticker.rotation.z = -(parseFloat(getComputedStyle(frame).getPropertyValue("--angle")) || 0) * Math.PI / 180;
    render();
  }

  function tick(now: number) {
    animation = 0;
    const elapsed = lastFrame ? Math.max(1, now - lastFrame) : 16;
    lastFrame = now;
    amount += (target - amount) * (1 - Math.exp(-elapsed / 92));
    if (Math.abs(target - amount) < 0.002) amount = target;
    render();
    if (amount !== target) animation = requestAnimationFrame(tick);
    else lastFrame = 0;
  }

  function setPeel(value: number, immediate = false) {
    target = Math.max(0, Math.min(1, value));
    if (immediate || motion.matches) {
      cancelAnimationFrame(animation);
      animation = lastFrame = 0;
      amount = target;
      render();
    } else if (!animation && amount !== target) {
      animation = requestAnimationFrame(tick);
    }
  }

  const settleForReducedMotion = () => { if (motion.matches) setPeel(target, true); };
  const observer = new ResizeObserver(resize);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(animation);
    observer.disconnect();
    motion.removeEventListener("change", settleForReducedMotion);
    canvas.removeEventListener("webglcontextlost", loseContext);
    geometry.dispose();
    front.dispose();
    back.dispose();
    shadow.dispose();
    texture.dispose();
    releaseRenderer();
  }

  function loseContext() {
    dispose();
    onContextLost();
  }

  canvas.addEventListener("webglcontextlost", loseContext);
  motion.addEventListener("change", settleForReducedMotion);
  observer.observe(stage);
  try {
    resize();
  } catch (error) {
    dispose();
    throw error;
  }
  return { setPeel, dispose };
}
