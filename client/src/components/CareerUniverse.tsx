import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface CareerUniverseProps {
  className?: string;
}

const ORB_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vSurfaceNoise;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  void main() {
    float broad = noise3(normal * 1.65 + vec3(0.0, uTime * 0.025, 0.0));
    float sculpt = noise3(position * 3.2 + vec3(7.0, 2.0, 4.0));
    float displacement = (broad - 0.5) * 0.075 + (sculpt - 0.5) * 0.025;
    vec3 displaced = position + normal * displacement;

    vSurfaceNoise = sculpt;
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(displaced, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vSurfaceNoise;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x);
    float b = mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x);
    float c = mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x);
    float d = mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x);
    return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
  }

  float fbm(vec3 p) {
    float value = 0.0;
    value += noise3(p) * 0.58;
    p = p * 2.05 + 11.7;
    value += noise3(p) * 0.27;
    p = p * 2.1 + 8.4;
    value += noise3(p) * 0.15;
    return value;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    vec3 keyLight = normalize(vec3(-0.58, 0.78, 0.84));
    vec3 warmFill = normalize(vec3(0.82, 0.18, 0.45));
    float diffuse = max(dot(n, keyLight), 0.0);
    float fill = max(dot(n, warmFill), 0.0);
    float rim = pow(1.0 - max(dot(n, viewDirection), 0.0), 2.65);
    float sheen = pow(max(dot(reflect(-keyLight, n), viewDirection), 0.0), 22.0);
    float grain = fbm(vWorldPosition * 4.2 + vec3(uTime * 0.01, 0.0, 2.0));
    float broad = fbm(vWorldPosition * 1.45 + vec3(4.0, 1.0, 5.0));

    vec3 color = uColor;
    color *= 0.53 + diffuse * 0.62 + fill * 0.12;
    color += vec3(0.11, 0.025, 0.012) * (grain - 0.43);
    color += vec3(0.17, 0.045, 0.024) * sheen;
    color += vec3(0.18, 0.04, 0.018) * rim;
    color *= 0.95 + (broad - 0.5) * 0.12 + (vSurfaceNoise - 0.5) * 0.08;

    gl_FragColor = vec4(color, 0.985);
  }
`;

const SATELLITE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vNoise;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    float grain = hash31(position * 3.1 + vec3(uSeed, uSeed * 0.7, 2.0));
    vec3 displaced = position + normal * (grain - 0.5) * 0.018;
    vNoise = grain;
    vNormal = normalize(normalMatrix * normal);
    vWorldPosition = (modelMatrix * vec4(displaced, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const SATELLITE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vNoise;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    vec3 lightDirection = normalize(vec3(-0.5, 0.8, 0.9));
    float diffuse = max(dot(n, lightDirection), 0.0);
    float rim = pow(1.0 - max(dot(n, viewDirection), 0.0), 2.4);
    float glint = pow(max(dot(reflect(-lightDirection, n), viewDirection), 0.0), 16.0);
    vec3 color = uColor * (0.52 + diffuse * 0.62);
    color += uColor * (vNoise - 0.5) * 0.14;
    color += vec3(0.14, 0.055, 0.025) * glint + vec3(0.08) * rim;
    gl_FragColor = vec4(color, 0.98);
  }
`;

const SHADOW_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADOW_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 centered = vUv - 0.5;
    float distanceFromCenter = length(centered * vec2(1.0, 1.38));
    float alpha = smoothstep(0.52, 0.03, distanceFromCenter) * 0.23;
    gl_FragColor = vec4(vec3(0.12, 0.09, 0.08), alpha);
  }
`;

function createOrbMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color("#d7654c") },
      uTime: { value: 0 },
    },
    vertexShader: ORB_VERTEX_SHADER,
    fragmentShader: ORB_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
  });
}

function createSatelliteMaterial(color: string, seed: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uSeed: { value: seed },
      uTime: { value: 0 },
    },
    vertexShader: SATELLITE_VERTEX_SHADER,
    fragmentShader: SATELLITE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
  });
}

function createOrbit(
  radiusX: number,
  radiusZ: number,
  color: string,
  opacity: number,
  tilt: THREE.Euler
) {
  const curve = new THREE.EllipseCurve(
    0,
    0,
    radiusX,
    radiusZ,
    0,
    Math.PI * 2,
    false,
    0
  );
  const points = curve
    .getPoints(180)
    .map(point => new THREE.Vector3(point.x, 0, point.y));
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const line = new THREE.LineLoop(geometry, material);
  line.rotation.copy(tilt);
  return line;
}

function disposeScene(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  scene.traverse(object => {
    const drawable = object as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (drawable.geometry) geometries.add(drawable.geometry);
    if (drawable.material) {
      if (Array.isArray(drawable.material)) {
        drawable.material.forEach(material => materials.add(material));
      } else {
        materials.add(drawable.material);
      }
    }
  });

  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

export default function CareerUniverse({ className }: CareerUniverseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrame = 0;
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    } catch {
      setWebglFailed(true);
      return () => {
        disposed = true;
      };
    }

    setWebglFailed(false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 30);
    camera.position.set(0, 0.15, 6.2);
    camera.lookAt(0, 0, 0);

    const universe = new THREE.Group();
    scene.add(universe);

    const orbMaterial = createOrbMaterial();
    const orbGeometry = new THREE.SphereGeometry(1.4, 56, 40);
    const orb = new THREE.Mesh(orbGeometry, orbMaterial);
    orb.position.set(0, 0.03, 0);
    universe.add(orb);

    const shadowMaterial = new THREE.ShaderMaterial({
      vertexShader: SHADOW_VERTEX_SHADER,
      fragmentShader: SHADOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.35, 1.6),
      shadowMaterial
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0.02, -1.42, 0.08);
    universe.add(shadow);

    universe.add(
      createOrbit(
        1.88,
        0.84,
        "#373331",
        0.34,
        new THREE.Euler(0.64, -0.18, 0.28)
      ),
      createOrbit(
        2.08,
        0.7,
        "#d7654c",
        0.42,
        new THREE.Euler(-0.42, 0.28, -0.22)
      ),
      createOrbit(
        1.78,
        1.26,
        "#5a514c",
        0.27,
        new THREE.Euler(1.08, 0.14, 0.12)
      )
    );

    const dottedArcPoints: THREE.Vector3[] = [];
    for (let index = 0; index < 26; index += 1) {
      const angle = -1.32 + (index / 25) * 2.55;
      dottedArcPoints.push(
        new THREE.Vector3(Math.cos(angle) * 2.18, 0.06, Math.sin(angle) * 0.87)
      );
    }
    const dottedGeometry = new THREE.BufferGeometry().setFromPoints(
      dottedArcPoints
    );
    const dottedMaterial = new THREE.PointsMaterial({
      color: "#d7654c",
      size: 0.042,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const dottedArc = new THREE.Points(dottedGeometry, dottedMaterial);
    dottedArc.rotation.set(-0.45, 0.2, -0.2);
    universe.add(dottedArc);

    const satelliteGeometry = new THREE.IcosahedronGeometry(0.115, 2);
    const satelliteSpecs = [
      {
        color: "#aab59b",
        radius: 1.92,
        phase: 0.4,
        speed: 0.15,
        tilt: 0.45,
        y: 0.08,
        scale: 1.1,
      },
      {
        color: "#eee5d1",
        radius: 2.13,
        phase: 2.15,
        speed: -0.11,
        tilt: -0.62,
        y: -0.1,
        scale: 0.86,
      },
      {
        color: "#d7654c",
        radius: 1.78,
        phase: 3.55,
        speed: 0.18,
        tilt: 1.02,
        y: 0.18,
        scale: 0.72,
      },
      {
        color: "#94a58c",
        radius: 2.2,
        phase: 5.0,
        speed: -0.09,
        tilt: 0.18,
        y: 0.02,
        scale: 0.68,
      },
      {
        color: "#f0dbc0",
        radius: 1.7,
        phase: 5.7,
        speed: 0.13,
        tilt: -1.14,
        y: -0.16,
        scale: 0.62,
      },
    ];

    const satelliteMaterials: THREE.ShaderMaterial[] = [];
    satelliteSpecs.forEach((spec, index) => {
      const orbit = new THREE.Group();
      orbit.rotation.set(
        spec.tilt,
        index * 0.74,
        index % 2 === 0 ? 0.18 : -0.24
      );
      orbit.userData = { phase: spec.phase, speed: spec.speed };

      const material = createSatelliteMaterial(spec.color, index + 1.7);
      satelliteMaterials.push(material);
      const satellite = new THREE.Mesh(satelliteGeometry, material);
      satellite.position.set(spec.radius, spec.y, 0);
      satellite.scale.setScalar(spec.scale);
      satellite.rotation.set(index * 0.3, index * 0.44, index * 0.19);
      orbit.add(satellite);
      universe.add(orbit);
    });

    const pointerTarget = new THREE.Vector2();
    const dragRotation = new THREE.Vector2(0.02, -0.08);
    const lastPointer = new THREE.Vector2();
    let dragging = false;

    const updatePointerTarget = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      pointerTarget.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        ((event.clientY - bounds.top) / bounds.height) * 2 - 1
      );
    };

    const onPointerMove = (event: PointerEvent) => {
      updatePointerTarget(event);
      if (!dragging) return;
      dragRotation.y += (event.clientX - lastPointer.x) * 0.005;
      dragRotation.x = THREE.MathUtils.clamp(
        dragRotation.x + (event.clientY - lastPointer.y) * 0.004,
        -0.72,
        0.72
      );
      lastPointer.set(event.clientX, event.clientY);
    };

    const endDrag = (event: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId))
        canvas.releasePointerCapture(event.pointerId);
    };

    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastPointer.set(event.clientX, event.clientY);
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    };

    const onPointerLeave = () => {
      if (!dragging) pointerTarget.set(0, 0);
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const resize = () => {
      if (!renderer || disposed) return;
      const width = Math.max(1, container.clientWidth || 680);
      const height = Math.max(1, container.clientHeight || 580);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const renderScene = (time: number) => {
      if (!renderer || disposed) return;
      const seconds = time * 0.001;
      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;
      if (!reducedMotion) {
        universe.rotation.x = THREE.MathUtils.lerp(
          universe.rotation.x,
          dragRotation.x + pointerTarget.y * 0.09,
          0.045
        );
        universe.rotation.y = THREE.MathUtils.lerp(
          universe.rotation.y,
          dragRotation.y + pointerTarget.x * 0.13,
          0.045
        );
        universe.rotation.z = Math.sin(seconds * 0.16) * 0.012;
        orbMaterial.uniforms.uTime.value = seconds;
        satelliteMaterials.forEach((material, index) => {
          material.uniforms.uTime.value = seconds + index * 0.37;
        });
        universe.children.forEach(child => {
          if (!(child instanceof THREE.Group) || !child.userData.phase) return;
          child.rotation.y =
            child.userData.phase + seconds * child.userData.speed;
        });
      }
      renderer.render(scene, camera);
    };

    resize();
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reducedMotion) {
      renderScene(0);
    } else {
      const animate = (time: number) => {
        renderScene(time);
        animationFrame = window.requestAnimationFrame(animate);
      };
      animationFrame = window.requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      disposeScene(scene);
      renderer?.renderLists.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
    };
  }, []);

  const rootStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
    height: "100%",
    minHeight: 280,
    minWidth: 220,
    overflow: "hidden",
    pointerEvents: "none",
    isolation: "isolate",
  };

  const fallbackStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    display: webglFailed ? "flex" : "none",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    background:
      "radial-gradient(circle at 50% 49%, rgba(215,101,76,.10), transparent 34%), transparent",
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={rootStyle}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          opacity: webglFailed ? 0 : 1,
          pointerEvents: webglFailed ? "none" : "auto",
          touchAction: "pan-y",
          cursor: "grab",
        }}
      />
      <div style={fallbackStyle} aria-hidden="true">
        <div
          style={{
            position: "absolute",
            width: "64%",
            height: "64%",
            borderRadius: "50%",
            transform: "translate(-1%, -2%)",
            background:
              "radial-gradient(circle at 31% 26%, #eea08a 0 8%, #d7654c 37%, #b84f3d 72%, #873b34 100%)",
            boxShadow:
              "-22px 28px 25px rgba(46, 35, 30, .22), inset 18px -20px 22px rgba(104, 43, 38, .2), inset -14px 12px 18px rgba(255, 210, 184, .18)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "86%",
            height: "37%",
            border: "1px solid rgba(55, 51, 49, .45)",
            borderRadius: "50%",
            transform: "rotate(-18deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: "92%",
            height: "30%",
            border: "1px solid rgba(215, 101, 76, .65)",
            borderRadius: "50%",
            transform: "rotate(34deg)",
          }}
        />
        <span
          style={{
            position: "absolute",
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#aab59b",
            top: "24%",
            left: "20%",
          }}
        />
        <span
          style={{
            position: "absolute",
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: "#eee5d1",
            top: "24%",
            right: "17%",
          }}
        />
        <span
          style={{
            position: "absolute",
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#d7654c",
            bottom: "24%",
            left: "16%",
          }}
        />
      </div>
    </div>
  );
}
