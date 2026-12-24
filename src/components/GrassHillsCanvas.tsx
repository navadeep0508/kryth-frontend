import { useEffect, useRef, useState } from 'react';

const HILLS_STILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261204_011841_525d6bab-30c3-4351-8bc6-64494d1c6e19.png&w=1600&q=88';

const HILLS_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261204_012027_448324b2-f1f7-48a8-8981-0699adc017d7.mp4';

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2((aPos.x + 1.0) * 0.5, 1.0 - (aPos.y + 1.0) * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision mediump float;
  uniform sampler2D uTex0;
  uniform sampler2D uTex1;
  uniform float uBlend;
  varying vec2 vUv;

  void main() {
    vec3 c0 = texture2D(uTex0, vUv).rgb;
    vec3 c1 = texture2D(uTex1, vUv).rgb;
    vec3 c = mix(c0, c1, uBlend);

    float maxRG = max(c.r, c.g);
    float d = c.b - maxRG;
    float alpha = 1.0 - smoothstep(0.05, 0.26, d);
    c.b = min(c.b, maxRG + 0.02);

    gl_FragColor = vec4(c * alpha, alpha);
  }
`;

interface GrassHillsCanvasProps {
  cursorNormX: number; // 0..1 across viewport width
  cursorNormY: number; // 0..1 across viewport height
}

export function GrassHillsCanvas({ cursorNormX, cursorNormY }: GrassHillsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  useEffect(() => {
    pointerRef.current = { x: cursorNormX, y: cursorNormY };
  }, [cursorNormX, cursorNormY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });

    if (!gl) {
      queueMicrotask(() => setFallbackActive(true));
      return;
    }

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      queueMicrotask(() => setFallbackActive(true));
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      queueMicrotask(() => setFallbackActive(true));
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      queueMicrotask(() => setFallbackActive(true));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTex0 = gl.getUniformLocation(prog, 'uTex0');
    const uTex1 = gl.getUniformLocation(prog, 'uTex1');
    const uBlend = gl.getUniformLocation(prog, 'uBlend');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const createTextureFromSource = (src: TexImageSource): WebGLTexture | null => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        return tex;
      } catch {
        gl.deleteTexture(tex);
        return null;
      }
    };

    const textures: WebGLTexture[] = [];
    let stillTex: WebGLTexture | null = null;
    let videoReadyFrames = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Load still frame first so grass paints immediately
    let disposed = false;
    const stillImg = new Image();
    stillImg.crossOrigin = 'anonymous';
    stillImg.onload = () => {
      if (disposed) return;
      const t = createTextureFromSource(stillImg);
      if (t) {
        stillTex = t;
      } else {
        setFallbackActive(true);
      }
    };
    stillImg.onerror = () => {
      if (!disposed) setFallbackActive(true);
    };
    stillImg.src = HILLS_STILL_URL;

    // Cache wind clip (~40 frames every ~0.12s at 1440x617)
    let hiddenVideo: HTMLVideoElement | null = null;
    const scratchCanvas = document.createElement('canvas');
    scratchCanvas.width = 1440;
    scratchCanvas.height = 617;
    const scratchCtx = scratchCanvas.getContext('2d');

    if (!prefersReduced && scratchCtx) {
      const video = document.createElement('video');
      hiddenVideo = video;
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.style.display = 'none';

      let lastSampleTime = -1;
      let captureRaf = 0;

      const finishCapture = () => {
        if (textures.length >= 8) {
          videoReadyFrames = true;
        }
        try {
          video.pause();
        } catch {
          // Ignore cleanup errors
        }
      };

      const stepCapture = () => {
        if (disposed) return;
        if (video.ended || textures.length >= 44) {
          finishCapture();
          return;
        }
        if (video.readyState >= 2 && video.currentTime - lastSampleTime >= 0.115) {
          lastSampleTime = video.currentTime;
          try {
            scratchCtx.drawImage(video, 0, 0, scratchCanvas.width, scratchCanvas.height);
            const tex = createTextureFromSource(scratchCanvas);
            if (tex) textures.push(tex);
          } catch {
            // CORS block during capture: stop caching and rely on stillTex / fallback
            finishCapture();
            return;
          }
        }
        captureRaf = requestAnimationFrame(stepCapture);
      };

      video.addEventListener(
        'canplay',
        () => {
          if (disposed) return;
          const p = video.play();
          if (p && p.then) {
            p.then(() => {
              captureRaf = requestAnimationFrame(stepCapture);
            }).catch(() => {
              // Autoplay blocked: rely gracefully on still frame
            });
          } else {
            captureRaf = requestAnimationFrame(stepCapture);
          }
        },
        { once: true }
      );

      video.addEventListener('ended', finishCapture, { once: true });
      video.src = HILLS_VIDEO_URL;

      const cleanupVideo = () => cancelAnimationFrame(captureRaf);
      video.addEventListener('error', cleanupVideo, { once: true });
    }

    // Smooth cursor + slow dual-sine wind sway loop
    let smoothedT = 0.5;
    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      if (disposed) return;

      const elapsed = (now - startTime) * 0.001;
      const sway = prefersReduced
        ? 0
        : Math.sin(elapsed * 0.85) * 0.055 + Math.sin(elapsed * 1.43) * 0.035;

      const targetT = Math.min(1, Math.max(0, pointerRef.current.x + sway));
      smoothedT += (targetT - smoothedT) * 0.08;

      gl.clear(gl.COLOR_BUFFER_BIT);

      if (videoReadyFrames && textures.length > 1) {
        const scaled = smoothedT * (textures.length - 1);
        const idx0 = Math.max(0, Math.min(textures.length - 1, Math.floor(scaled)));
        const idx1 = Math.max(0, Math.min(textures.length - 1, Math.ceil(scaled)));
        const frac = scaled - idx0;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[idx0]);
        gl.uniform1i(uTex0, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[idx1]);
        gl.uniform1i(uTex1, 1);

        gl.uniform1f(uBlend, frac);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (stillTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, stillTex);
        gl.uniform1i(uTex0, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, stillTex);
        gl.uniform1i(uTex1, 1);

        gl.uniform1f(uBlend, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (hiddenVideo) {
        try {
          hiddenVideo.pause();
          hiddenVideo.removeAttribute('src');
        } catch {
          // Ignore
        }
      }
      if (stillTex) gl.deleteTexture(stillTex);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  // Gentle parallax shift up to 1.2rem horizontal and 0.5rem vertical against cursor
  const shiftX = (0.5 - cursorNormX) * 2.4; // ±1.2rem
  const shiftY = (0.5 - cursorNormY) * 1.0; // ±0.5rem

  return (
    <div
      aria-hidden="true"
      style={{ transform: `translate3d(${shiftX.toFixed(3)}rem, ${shiftY.toFixed(3)}rem, 0)` }}
      className="pointer-events-none absolute inset-x-[-2rem] -bottom-[10.5rem] z-10 aspect-[21/9] max-[900px]:-bottom-[4rem] max-[900px]:min-h-[24rem]"
    >
      {fallbackActive ? (
        <svg viewBox="0 0 1440 617" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="grass-hill-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#89B45A" />
              <stop offset="45%" stopColor="#3B7A3B" />
              <stop offset="100%" stopColor="#1D4B24" />
            </linearGradient>
          </defs>
          <path
            d="M0,250 C240,140 520,260 790,190 C1060,120 1260,170 1440,220 L1440,617 L0,617 Z"
            fill="url(#grass-hill-grad)"
          />
          <path
            d="M0,330 C300,220 640,360 960,270 C1180,210 1330,250 1440,295 L1440,617 L0,617 Z"
            fill="#285F2D"
            opacity="0.92"
          />
        </svg>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
