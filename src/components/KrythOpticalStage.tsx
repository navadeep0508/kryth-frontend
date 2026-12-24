import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OPTICAL_FACETS, type OpticalFacetId } from '../data/opticalFacetsData';

interface KrythOpticalStageProps {
  activeFacet: OpticalFacetId;
  onSelectFacet: (id: OpticalFacetId) => void;
}

const VERT_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mvPos = viewMatrix * worldPos;
    gl_Position = projectionMatrix * mvPos;
    vNormal = normalize(normalMatrix * normal);
    vEye = normalize(mvPos.xyz);
  }
`;

const FRAG_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform float uRefractPower;
  uniform float uChromatic;
  uniform float uSaturation;
  uniform float uShininess;
  uniform float uDiffuseness;
  uniform float uFresnelPower;
  uniform vec3 uLight;
  uniform float uBackside;

  varying vec3 vNormal;
  varying vec3 vEye;

  float specTerm(vec3 n, vec3 eye, vec3 lightDir, float shininess, float diff) {
    vec3 l = normalize(-lightDir);
    vec3 v = -eye;
    vec3 h = normalize(l + v);
    return pow(max(dot(n, h), 0.0), shininess) + max(dot(n, l), 0.0) * diff;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec3 n = normalize(vNormal);
    if (uBackside > 0.5) {
      n = -n;
    }
    vec3 eye = normalize(vEye);

    const float iorR = 1.13;
    const float iorY = 1.145;
    const float iorG = 1.165;
    const float iorC = 1.185;
    const float iorB = 1.20;
    const float iorP = 1.21;

    vec3 accum = vec3(0.0);
    const int LOOP = 12;

    for (int i = 0; i < LOOP; i++) {
      float slide = float(i) / float(LOOP) * 0.032;

      vec3 refR = refract(eye, n, 1.0 / iorR);
      vec3 refY = refract(eye, n, 1.0 / iorY);
      vec3 refG = refract(eye, n, 1.0 / iorG);
      vec3 refC = refract(eye, n, 1.0 / iorC);
      vec3 refB = refract(eye, n, 1.0 / iorB);
      vec3 refP = refract(eye, n, 1.0 / iorP);

      vec2 uvR = clamp(uv + refR.xy * (uRefractPower + slide * 1.0) * uChromatic, vec2(0.015), vec2(0.985));
      vec2 uvY = clamp(uv + refY.xy * (uRefractPower + slide * 1.0) * uChromatic, vec2(0.015), vec2(0.985));
      vec2 uvG = clamp(uv + refG.xy * (uRefractPower + slide * 1.8) * uChromatic, vec2(0.015), vec2(0.985));
      vec2 uvC = clamp(uv + refC.xy * (uRefractPower + slide * 2.2) * uChromatic, vec2(0.015), vec2(0.985));
      vec2 uvB = clamp(uv + refB.xy * (uRefractPower + slide * 2.6) * uChromatic, vec2(0.015), vec2(0.985));
      vec2 uvP = clamp(uv + refP.xy * (uRefractPower + slide * 1.0) * uChromatic, vec2(0.015), vec2(0.985));

      vec4 texR = texture2D(uTexture, uvR);
      vec4 texY = texture2D(uTexture, uvY);
      vec4 texG = texture2D(uTexture, uvG);
      vec4 texC = texture2D(uTexture, uvC);
      vec4 texB = texture2D(uTexture, uvB);
      vec4 texP = texture2D(uTexture, uvP);

      float r = texR.x * 0.5;
      float y = (texY.x * 2.0 + texY.y * 2.0 - texY.z) / 6.0;
      float g = texG.y * 0.5;
      float c = (texC.y * 2.0 + texC.z * 2.0 - texC.x) / 6.0;
      float b = texB.z * 0.5;
      float p = (texP.z * 2.0 + texP.x * 2.0 - texP.y) / 6.0;

      float R = r + (2.0 * p + 2.0 * y - c) / 3.0;
      float G = g + (2.0 * y + 2.0 * c - p) / 3.0;
      float B = b + (2.0 * c + 2.0 * p - y) / 3.0;

      accum += vec3(R, G, B);
    }

    vec3 color = accum / float(LOOP);
    float luma = dot(color, vec3(0.2125, 0.7154, 0.0721));
    color = mix(vec3(luma), color, uSaturation);

    color = mix(color, vec3(0.88, 0.925, 0.995), uBackside > 0.5 ? 0.22 : 0.14);

    float spec = specTerm(n, eye, uLight, uShininess, uDiffuseness)
               + 0.4 * specTerm(n, eye, vec3(1.0, 1.0, -0.8), uShininess * 0.65, uDiffuseness * 0.5);
    color += vec3(clamp(spec, 0.0, 0.55)) * (uBackside > 0.5 ? 0.2 : 0.68);

    float fresnel = pow(clamp(1.0 + dot(eye, n), 0.0, 1.0), uFresnelPower);
    vec3 sapphireRim = vec3(0.14, 0.40, 0.96);
    color = mix(color, sapphireRim, fresnel * (uBackside > 0.5 ? 0.22 : 0.44));

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BG_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(uTex, vUv);
    #include <colorspace_fragment>
  }
`;

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function KrythOpticalStage({ activeFacet, onSelectFacet }: KrythOpticalStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState<boolean>(() => detectWebGLSupport());
  const [isDragging, setIsDragging] = useState(false);

  const initialFacetRef = useRef<OpticalFacetId>(activeFacet);
  const targetQuatRef = useRef<THREE.Quaternion | null>(null);
  const snapActiveRef = useRef(false);

  useEffect(() => {
    const spec = OPTICAL_FACETS.find((f) => f.id === activeFacet) ?? OPTICAL_FACETS[0];
    const euler = new THREE.Euler(spec.euler[0], spec.euler[1], spec.euler[2], 'XYZ');
    targetQuatRef.current = new THREE.Quaternion().setFromEuler(euler);
    snapActiveRef.current = true;
  }, [activeFacet]);

  useEffect(() => {
    if (!webglReady) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xf4f6fa, 1);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 10.5);
    camera.lookAt(0, 0, 0);

    const bgCanvas = document.createElement('canvas');
    const bgCtx = bgCanvas.getContext('2d');
    const bgTex = new THREE.CanvasTexture(bgCanvas);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    bgTex.minFilter = THREE.LinearFilter;
    bgTex.magFilter = THREE.LinearFilter;
    bgTex.generateMipmaps = false;

    const drawBackdropCanvas = (width: number, height: number, dpr: number) => {
      const cw = Math.max(2, Math.floor(width * dpr));
      const ch = Math.max(2, Math.floor(height * dpr));
      if (bgCanvas.width !== cw || bgCanvas.height !== ch) {
        bgCanvas.width = cw;
        bgCanvas.height = ch;
      }
      if (!bgCtx) return;

      bgCtx.save();
      bgCtx.scale(dpr, dpr);

      bgCtx.fillStyle = '#F4F6FA';
      bgCtx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const unit = Math.min(width, height);

      // Panoramic horizontal architectural drafting axis + concentric spatial rings
      bgCtx.strokeStyle = 'rgba(13, 17, 24, 0.055)';
      bgCtx.lineWidth = 1;
      [0.32, 0.44, 0.58].forEach((rRatio) => {
        bgCtx.beginPath();
        bgCtx.arc(cx, cy, unit * rRatio, 0, Math.PI * 2);
        bgCtx.stroke();
      });

      bgCtx.beginPath();
      bgCtx.moveTo(width * 0.06, cy);
      bgCtx.lineTo(width * 0.94, cy);
      bgCtx.moveTo(cx, height * 0.08);
      bgCtx.lineTo(cx, height * 0.92);
      bgCtx.stroke();

      // Subtle architectural KRYTH centerpiece typography behind the crystal
      const fontPx = Math.max(42, Math.min(height * 0.28, width * 0.14));
      bgCtx.font = `600 ${fontPx}px "Instrument Sans", "Segoe UI", system-ui, sans-serif`;
      bgCtx.textAlign = 'center';
      bgCtx.textBaseline = 'middle';
      bgCtx.fillStyle = 'rgba(13, 17, 24, 0.085)';
      bgCtx.fillText('KRYTH', cx, cy);

      bgCtx.restore();
      bgTex.needsUpdate = true;
    };

    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.Camera();
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      uniforms: { uTex: { value: bgTex } },
      depthTest: false,
      depthWrite: false,
    });
    const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
    bgQuad.frustumCulled = false;
    bgScene.add(bgQuad);

    const scene = new THREE.Scene();
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(3.5, 4.5, 5);
    const rimLight = new THREE.DirectionalLight(0x165dff, 1.2);
    rimLight.position.set(-4, -2, 3);
    scene.add(ambientLight, keyLight, rimLight);

    const pivot = new THREE.Group();
    const spinner = new THREE.Group();
    const coreSpinner = new THREE.Group();
    pivot.add(spinner);
    scene.add(pivot);

    // Sculptural panoramic assembly:
    // Center refractive KRYTH crystal + two flanking 3D floating architectural glass workspace wings!
    const innerGroup = new THREE.Group();

    const coreGeo = new THREE.OctahedronGeometry(0.18, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x165dff,
      emissive: 0x0b369c,
      emissiveIntensity: 0.32,
      roughness: 0.16,
      metalness: 0.25,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreSpinner.add(coreMesh);

    const ribGeo = new THREE.BoxGeometry(0.02, 0.52, 0.02);
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0x165dff,
      roughness: 0.2,
      metalness: 0.45,
    });
    const ribAngles = [0, Math.PI / 6, Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3, (5 * Math.PI) / 6];
    ribAngles.forEach((angle, idx) => {
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.rotation.z = angle;
      rib.rotation.x = idx % 2 === 0 ? 0.18 : -0.18;
      coreSpinner.add(rib);
    });
    innerGroup.add(coreSpinner);

    const slabSpecs: Array<{
      size: [number, number, number];
      pos: [number, number, number];
      rot: [number, number, number];
      color: number;
      opacity: number;
      edgeColor: number;
    }> = [
      {
        size: [0.24, 0.58, 0.024],
        pos: [-0.25, 0.0, -0.16],
        rot: [0, 0.15, 0],
        color: 0xe6ebf5,
        opacity: 0.88,
        edgeColor: 0x64748b,
      },
      {
        size: [0.46, 0.58, 0.026],
        pos: [0.05, 0.02, 0.04],
        rot: [0, 0, 0],
        color: 0xffffff,
        opacity: 0.94,
        edgeColor: 0x165dff,
      },
      {
        size: [0.34, 0.54, 0.022],
        pos: [0.24, -0.02, 0.22],
        rot: [0, -0.16, 0],
        color: 0xdbe7ff,
        opacity: 0.84,
        edgeColor: 0x165dff,
      },
    ];

    const disposables: Array<{ dispose: () => void }> = [
      bgTex,
      bgMat,
      bgQuad.geometry,
      coreGeo,
      coreMat,
      ribGeo,
      ribMat,
    ];

    slabSpecs.forEach((spec) => {
      const geo = new RoundedBoxGeometry(spec.size[0], spec.size[1], spec.size[2], 3, 0.012);
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        roughness: 0.24,
        metalness: 0.08,
      });
      const slab = new THREE.Mesh(geo, mat);
      slab.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      slab.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);

      const edges = new THREE.EdgesGeometry(geo);
      const lineMat = new THREE.LineBasicMaterial({
        color: spec.edgeColor,
        transparent: true,
        opacity: spec.edgeColor === 0x165dff ? 0.55 : 0.35,
      });
      slab.add(new THREE.LineSegments(edges, lineMat));
      innerGroup.add(slab);
      disposables.push(geo, mat, edges, lineMat);
    });

    // Two wide flanking spatial architectural wing panes orbiting smoothly on left/right axes
    const wingGeo = new RoundedBoxGeometry(0.46, 0.32, 0.016, 3, 0.018);
    const wingEdgeGeo = new THREE.EdgesGeometry(wingGeo);
    const leftWingMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      roughness: 0.2,
    });
    const rightWingMat = new THREE.MeshStandardMaterial({
      color: 0xeef3ff,
      transparent: true,
      opacity: 0.72,
      roughness: 0.2,
    });
    const wingEdgeMat = new THREE.LineBasicMaterial({
      color: 0x165dff,
      transparent: true,
      opacity: 0.32,
    });

    const leftWing = new THREE.Mesh(wingGeo, leftWingMat);
    leftWing.position.set(-1.12, -0.06, -0.35);
    leftWing.rotation.set(0.12, 0.38, -0.04);
    leftWing.add(new THREE.LineSegments(wingEdgeGeo, wingEdgeMat));

    const rightWing = new THREE.Mesh(wingGeo, rightWingMat);
    rightWing.position.set(1.12, 0.06, -0.28);
    rightWing.rotation.set(-0.08, -0.38, 0.04);
    rightWing.add(new THREE.LineSegments(wingEdgeGeo, wingEdgeMat));

    pivot.add(leftWing, rightWing);
    disposables.push(wingGeo, wingEdgeGeo, leftWingMat, rightWingMat, wingEdgeMat);

    // Wide orbital trajectory ring
    const ringGeo = new THREE.TorusGeometry(0.92, 0.0045, 8, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x165dff,
      transparent: true,
      opacity: 0.26,
    });
    const orbitalRing = new THREE.Mesh(ringGeo, ringMat);
    orbitalRing.rotation.set(Math.PI / 2.3, 0.22, 0);
    spinner.add(orbitalRing);
    disposables.push(ringGeo, ringMat);

    const outerGeo = new RoundedBoxGeometry(1.06, 1.06, 1.06, 6, 0.14);
    const rtBack = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType });
    const rtFront = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType });

    const uRes = new THREE.Vector2(512, 512);
    const uLight = new THREE.Vector3(-1, 1, 1);

    const makeGlassMat = (backside: boolean) =>
      new THREE.ShaderMaterial({
        vertexShader: VERT_SHADER,
        fragmentShader: FRAG_SHADER,
        side: backside ? THREE.BackSide : THREE.FrontSide,
        transparent: !backside,
        uniforms: {
          uTexture: { value: backside ? rtBack.texture : rtFront.texture },
          uResolution: { value: uRes },
          uRefractPower: { value: backside ? 0.15 : 0.21 },
          uChromatic: { value: 0.38 },
          uSaturation: { value: 1.08 },
          uShininess: { value: 84 },
          uDiffuseness: { value: 0.04 },
          uFresnelPower: { value: 3.1 },
          uLight: { value: uLight },
          uBackside: { value: backside ? 1.0 : 0.0 },
        },
      });

    const backMat = makeGlassMat(true);
    const frontMat = makeGlassMat(false);
    const cubeBack = new THREE.Mesh(outerGeo, backMat);
    const cubeFront = new THREE.Mesh(outerGeo, frontMat);

    const cubeEdgeGeo = new THREE.EdgesGeometry(outerGeo, 20);
    const cubeEdgeMat = new THREE.LineBasicMaterial({
      color: 0x3b4963,
      transparent: true,
      opacity: 0.16,
    });
    const cubeWire = new THREE.LineSegments(cubeEdgeGeo, cubeEdgeMat);

    const glassGroup = new THREE.Group();
    glassGroup.add(innerGroup);
    glassGroup.add(cubeBack);
    glassGroup.add(cubeFront);
    glassGroup.add(cubeWire);
    spinner.add(glassGroup);

    disposables.push(outerGeo, rtBack, rtFront, backMat, frontMat, cubeEdgeGeo, cubeEdgeMat);

    const initSpec = OPTICAL_FACETS.find((f) => f.id === initialFacetRef.current) ?? OPTICAL_FACETS[0];
    spinner.quaternion.setFromEuler(new THREE.Euler(initSpec.euler[0], initSpec.euler[1], initSpec.euler[2], 'XYZ'));

    let width = 1;
    let height = 1;
    let dpr = 1;

    const layout = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const drawW = Math.max(2, Math.floor(width * dpr));
      const drawH = Math.max(2, Math.floor(height * dpr));
      rtBack.setSize(drawW, drawH);
      rtFront.setSize(drawW, drawH);
      uRes.set(drawW, drawH);

      drawBackdropCanvas(width, height, dpr);

      const fovRad = (camera.fov * Math.PI) / 180;
      const visH = 2 * Math.tan(fovRad / 2) * camera.position.z;
      const pxSize = Math.min(height * 0.78, width * 0.56);
      const scale = (pxSize / height) * visH * 0.72;
      pivot.scale.setScalar(scale);

      const hideWings = width < 640;
      leftWing.visible = !hideWings;
      rightWing.visible = !hideWings;
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(container);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        drawBackdropCanvas(width, height, dpr);
      });
    }

    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;
    let lastReleaseTime = performance.now() - 2000;
    let hoverOffsetX = 0;
    let hoverOffsetY = 0;

    const qY = new THREE.Quaternion();
    const qX = new THREE.Quaternion();
    const axisY = new THREE.Vector3(0, 1, 0);
    const axisX = new THREE.Vector3(1, 0, 0);

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      dragging = true;
      snapActiveRef.current = false;
      setIsDragging(true);
      prevX = e.clientX;
      prevY = e.clientY;
      velX = 0;
      velY = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        hoverOffsetX = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        hoverOffsetY = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      }

      if (!dragging) return;
      const dx = (e.clientX - prevX) * 0.0085;
      const dy = (e.clientY - prevY) * 0.0085;
      prevX = e.clientX;
      prevY = e.clientY;

      velX = dx;
      velY = dy;

      qY.setFromAxisAngle(axisY, dx);
      qX.setFromAxisAngle(axisX, dy);
      spinner.quaternion.premultiply(qY).premultiply(qX).normalize();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);
      lastReleaseTime = performance.now();
      if (e.pointerType !== 'touch') {
        try {
          if (canvas.hasPointerCapture(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const frameRatio = dt * 60;

      uLight.set(-1 + hoverOffsetX * 0.6, 1 - hoverOffsetY * 0.5, 1.1);

      // Gentle camera parallax for flanking architectural wings
      if (!prefersReducedMotion) {
        pivot.rotation.y += (hoverOffsetX * 0.08 - pivot.rotation.y) * 0.05 * frameRatio;
        pivot.rotation.x += (-hoverOffsetY * 0.05 - pivot.rotation.x) * 0.05 * frameRatio;
      }

      if (snapActiveRef.current && targetQuatRef.current && !dragging) {
        spinner.quaternion.slerp(targetQuatRef.current, Math.min(1, 0.09 * frameRatio));
        if (spinner.quaternion.angleTo(targetQuatRef.current) < 0.004) {
          snapActiveRef.current = false;
        }
      } else if (!dragging) {
        if (Math.abs(velX) > 0.0001 || Math.abs(velY) > 0.0001) {
          qY.setFromAxisAngle(axisY, velX * frameRatio * 0.5);
          qX.setFromAxisAngle(axisX, velY * frameRatio * 0.5);
          spinner.quaternion.premultiply(qY).premultiply(qX).normalize();
          const damp = Math.pow(0.92, frameRatio);
          velX *= damp;
          velY *= damp;
        } else if (!prefersReducedMotion && now - lastReleaseTime > 600) {
          const driftBlend = Math.min(1, (now - lastReleaseTime - 600) / 1000);
          qY.setFromAxisAngle(axisY, 0.0028 * driftBlend * frameRatio);
          qX.setFromAxisAngle(axisX, 0.0008 * driftBlend * frameRatio);
          spinner.quaternion.premultiply(qY).premultiply(qX).normalize();
        }
      }

      if (!prefersReducedMotion) {
        coreSpinner.rotation.y += 0.004 * frameRatio;
        orbitalRing.rotation.z += 0.0018 * frameRatio;
      }

      cubeBack.visible = false;
      cubeFront.visible = false;
      innerGroup.visible = false;
      orbitalRing.visible = false;

      renderer.setRenderTarget(rtBack);
      renderer.autoClear = true;
      renderer.render(bgScene, bgCamera);

      innerGroup.visible = true;
      cubeBack.visible = true;
      renderer.setRenderTarget(rtFront);
      renderer.autoClear = true;
      renderer.render(bgScene, bgCamera);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);

      cubeBack.visible = false;
      orbitalRing.visible = true;
      cubeFront.visible = true;

      renderer.setRenderTarget(null);
      renderer.autoClear = true;
      renderer.render(bgScene, bgCamera);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [webglReady]);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none">
      {webglReady ? (
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D KRYTH workspace crystal. Drag to orbit or switch subsystem view."
          className={`block h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        />
      ) : (
        <div className="spatial-perspective flex h-full w-full items-center justify-center">
          <div
            style={{ transform: 'rotateX(-18deg) rotateY(28deg)', transformStyle: 'preserve-3d' }}
            className="relative h-56 w-56 rounded-3xl border border-[rgba(13,17,24,0.14)] bg-white/80 shadow-2xl backdrop-blur-md"
          >
            <div
              style={{ transform: 'translateZ(28px)' }}
              className="absolute inset-6 rounded-2xl border border-[#C7D8FF] bg-[#EEF3FF]/70"
            />
          </div>
        </div>
      )}

      {/* Subtle corner drag cue */}
      <div className="pointer-events-none absolute top-3 right-6 z-10 hidden sm:block">
        <span className="inline-block rounded-full border border-[rgba(13,17,24,0.08)] bg-white/85 px-3 py-1 font-mono text-[11px] text-[#5D677A] backdrop-blur-sm">
          Drag 3D assembly
        </span>
      </div>

      {/* Centered bottom orbital angle selector bar */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center">
        <div
          role="tablist"
          aria-label="Rotate 3D workspace view"
          className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[rgba(13,17,24,0.1)] bg-white/90 p-1 shadow-[0_10px_30px_-12px_rgba(13,17,24,0.14)] backdrop-blur-md"
        >
          {OPTICAL_FACETS.map((facet) => {
            const active = facet.id === activeFacet;
            return (
              <button
                key={facet.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectFacet(facet.id)}
                className={`min-h-8 whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#165DFF] text-white'
                    : 'text-[#464F60] hover:bg-[#F4F6FA] hover:text-[#0D1118]'
                }`}
              >
                {facet.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
