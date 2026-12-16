import { useEffect, useRef, useState } from "react";
import { Move3D } from "lucide-react";

export default function Cube() {
  const surface = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(false);
  const control = useRef({
    rotate: (_x: number, _y: number) => {},
    toggle: (_open: boolean) => {},
  });
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    const canvas = surface.current!;
    const stage = canvas.closest("section")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false,
      dispose = () => {};
    const mod = "/three/three.module.min.js",
      rounded = "/three/rounded.js";
    Promise.all([
      import(/* @vite-ignore */ mod),
      import(/* @vite-ignore */ rounded),
    ])
      .then(([T, { RoundedBoxGeometry }]) => {
        if (stopped) return;
        const scene = new T.Scene(),
          camera = new T.OrthographicCamera(-3.05, 3.05, 3.05, -3.05, 0.1, 40);
        camera.position.z = 10;
        const renderer = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        const cube = new T.Group();
        scene.add(cube, new T.HemisphereLight(0xfff7e7, 0xb14d30, 1.65));
        for (const [x, y, z, intensity] of [
          [-4, 7, 3, 3.7],
          [4, 3, -3, 4],
          [-1, -3, 1, 0.4],
        ]) {
          const light = new T.DirectionalLight(0xfff5e9, intensity);
          light.position.set(x, y, z);
          scene.add(light);
        }
        const geom = new RoundedBoxGeometry(0.986, 0.986, 0.986, 4, 0.105);
        const shell = new T.MeshStandardMaterial({
          color: 0xd64314,
          metalness: 0.28,
          roughness: 0.29,
        });
        const inner = new T.MeshStandardMaterial({
          color: 0x3d251f,
          roughness: 0.42,
        });
        const blocks = new T.InstancedMesh(geom, shell, 26),
          anchor = new T.Mesh(geom, inner);
        cube.add(blocks, anchor);
        const matrix = new T.Matrix4();
        let rotX = 0.53,
          rotY = -0.62,
          tiltX = 0,
          tiltY = 0,
          expand = 0,
          target = 0,
          drag = false,
          px = 0,
          py = 0,
          vx = 0,
          vy = 0,
          lastMove = 0,
          frame = 0,
          prev = 0;
        function paint(time: number) {
          frame = 0;
          const step = Math.min(32, time - prev || 16) / 16;
          prev = time;
          const k = motion.matches ? 1 : 1 - Math.pow(0.7, step);
          if (!drag) {
            rotX += vx * step;
            rotY += vy * step;
            vx *= Math.pow(0.76, step);
            vy *= Math.pow(0.76, step);
          }
          cube.rotation.x += (rotX + tiltX - cube.rotation.x) * (drag ? 1 : k);
          cube.rotation.y += (rotY + tiltY - cube.rotation.y) * (drag ? 1 : k);
          cube.rotation.z = -0.13;
          expand += (target - expand) * k;
          let idx = 0;
          const spacing = 1 + expand * 0.58;
          for (let x = -1; x <= 1; x++)
            for (let y = -1; y <= 1; y++)
              for (let z = -1; z <= 1; z++) {
                if (x || y || z)
                  blocks.setMatrixAt(
                    idx++,
                    matrix.makeTranslation(
                      x * spacing,
                      y * spacing,
                      z * spacing,
                    ),
                  );
              }
          blocks.instanceMatrix.needsUpdate = true;
          cube.scale.setScalar(1.08 - expand * 0.27);
          renderer.render(scene, camera);
          if (
            Math.abs(target - expand) +
              Math.abs(cube.rotation.x - rotX - tiltX) +
              Math.abs(cube.rotation.y - rotY - tiltY) +
              (drag ? 0 : Math.abs(vx) + Math.abs(vy)) >
            0.001
          )
            request();
        }
        function request() {
          if (!frame) frame = requestAnimationFrame(paint);
        }
        function down(e: PointerEvent) {
          canvas.setPointerCapture(e.pointerId);
          drag = true;
          px = e.clientX;
          py = e.clientY;
          vx = vy = 0;
          rotX = cube.rotation.x;
          rotY = cube.rotation.y;
          tiltX = tiltY = 0;
        }
        function move(e: PointerEvent) {
          if (drag) {
            const dx = (e.clientX - px) * 0.015,
              dy = (e.clientY - py) * 0.015;
            rotY += dx;
            rotX += dy;
            px = e.clientX;
            py = e.clientY;
            vx = Math.min(0.15, Math.max(-0.15, dy));
            vy = Math.min(0.15, Math.max(-0.15, dx));
            lastMove = performance.now();
          } else if (!motion.matches && e.pointerType === "mouse") {
            tiltY = (e.clientX / window.innerWidth - 0.5) * 0.8;
            tiltX = (e.clientY / window.innerHeight - 0.5) * 0.6;
            stage.style.setProperty("--reach", tiltX * 3 + "deg");
          }
          request();
        }
        function up() {
          drag = false;
          if (motion.matches || performance.now() - lastMove > 65) {
            vx = vy = 0;
          }
          request();
        }
        function leave() {
          tiltX = tiltY = 0;
          stage.style.setProperty("--reach", "0deg");
          request();
        }
        function resize() {
          renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
          request();
        }
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);
        control.current = {
          rotate: (x, y) => {
            rotX += x;
            rotY += y;
            request();
          },
          toggle: (open) => {
            target = Number(open);
            rotY += 0.34;
            request();
          },
        };
        cube.rotation.set(rotX, rotY, 0);
        resize();
        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("lostpointercapture", up);
        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerleave", leave);
        dispose = () => {
          cancelAnimationFrame(frame);
          ro.disconnect();
          stage.removeEventListener("pointermove", move);
          stage.removeEventListener("pointerleave", leave);
          canvas.removeEventListener("pointerdown", down);
          canvas.removeEventListener("lostpointercapture", up);
          blocks.dispose();
          geom.dispose();
          inner.dispose();
          shell.dispose();
          renderer.dispose();
        };
      })
      .catch(() => {
        if (!stopped) setWebgl(false);
      });
    return () => {
      stopped = true;
      dispose();
    };
  }, []);
  return (
    <div className="target" title="Drag the cube to rotate it">
      {webgl ? (
        <>
          <canvas
            ref={surface}
            tabIndex={0}
            role="group"
            aria-label="3D cube. Drag or use arrow keys to turn."
            onKeyDown={(e) => {
              const i = [
                "ArrowLeft",
                "ArrowRight",
                "ArrowUp",
                "ArrowDown",
              ].indexOf(e.key);
              if (i >= 0) {
                e.preventDefault();
                control.current.rotate(
                  [0, 0, -0.35, 0.35][i],
                  [-0.35, 0.35, 0, 0][i],
                );
              }
            }}
          />
          <button
            onClick={() => {
              control.current.toggle(!split);
              setSplit(!split);
            }}
            aria-pressed={split}
          >
            <Move3D size={16} />
            {split ? "Assemble" : "Take apart"}
          </button>
        </>
      ) : (
        <div className="backup" aria-hidden="true">
          ◆
        </div>
      )}
    </div>
  );
}
