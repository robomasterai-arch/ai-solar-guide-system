
import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Html,
  Sky,
  ContactShadows,
  Line,
} from "@react-three/drei";
import * as THREE from "three";

// --------------------------------
// Helper Functions
// --------------------------------

function getNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

function formatWatts(value) {
  return `${Math.round(getNumber(value))} W`;
}

// --------------------------------
// 3D Labels
// --------------------------------

function Label({ children, position }) {
  return (
    <Html position={position} center distanceFactor={12}>
      <div
        style={{
          background: "rgba(15,23,42,0.94)",
          color: "#fff",
          padding: "5px 9px",
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 600,
          whiteSpace: "nowrap",
          border: "1px solid rgba(255,255,255,0.2)",
          pointerEvents: "none",
          boxShadow: "0 3px 10px rgba(0,0,0,0.15)",
        }}
      >
        {children}
      </div>
    </Html>
  );
}

// --------------------------------
// Sun
// --------------------------------

function Sun({ isNight, sunlightPercent }) {
  const sunRef = useRef();

  useFrame((state) => {
    if (sunRef.current) {
      sunRef.current.rotation.y =
        state.clock.elapsedTime * 0.15;
    }
  });

  if (isNight) return null;

  return (
    <group position={[0, 7, -5]}>
      <mesh ref={sunRef}>
        <sphereGeometry args={[0.65, 32, 32]} />
        <meshStandardMaterial
          color="#FFD166"
          emissive="#FFB703"
          emissiveIntensity={Math.max(
            0.2,
            sunlightPercent / 40
          )}
        />
      </mesh>

      <pointLight
        color="#FFD166"
        intensity={Math.max(
          0.2,
          sunlightPercent / 18
        )}
        distance={25}
      />

      <Label position={[0, 1.1, 0]}>
        SUN
      </Label>
    </group>
  );
}

// --------------------------------
// Solar Panel
// --------------------------------

function SolarPanel({ position }) {
  return (
    <group
      position={position}
      rotation={[-0.25, 0, 0]}
    >
      <mesh>
        <boxGeometry args={[1.35, 0.08, 0.95]} />
        <meshStandardMaterial
          color="#A8B5C5"
          metalness={0.7}
        />
      </mesh>

      <mesh position={[0, 0.055, 0]}>
        <boxGeometry args={[1.27, 0.025, 0.87]} />
        <meshStandardMaterial
          color="#123B62"
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={`v${i}`}
          position={[-0.48 + i * 0.32, 0.075, 0]}
        >
          <boxGeometry args={[0.012, 0.01, 0.85]} />
          <meshBasicMaterial color="#8DBCEB" />
        </mesh>
      ))}

      {Array.from({ length: 3 }, (_, i) => (
        <mesh
          key={`h${i}`}
          position={[0, 0.075, -0.28 + i * 0.28]}
        >
          <boxGeometry args={[1.25, 0.01, 0.012]} />
          <meshBasicMaterial color="#8DBCEB" />
        </mesh>
      ))}

      {[-0.5, 0.5].map((x) => (
        <mesh
          key={x}
          position={[x, -0.3, 0.3]}
        >
          <cylinderGeometry args={[0.035, 0.035, 0.6, 8]} />
          <meshStandardMaterial color="#64748B" />
        </mesh>
      ))}
    </group>
  );
}

// --------------------------------
// Solar Array + Live Generation
// --------------------------------

function SolarArray({ panelCount, generation }) {
  const totalCount = Math.max(1, Math.floor(getNumber(panelCount) || 1));

  // Draw at most 20 panels; the label still shows the real total.
  const safeCount = Math.min(20, totalCount);

  const columns = Math.min(4, safeCount);

  return (
    <group position={[-5, 0, 0]}>
      {Array.from({ length: safeCount }, (_, index) => {
        const x =
          (index % columns) * 1.55 -
          ((columns - 1) * 1.55) / 2;

        const z =
          Math.floor(index / columns) * 1.3 - 1;

        return (
          <SolarPanel
            key={index}
            position={[x, 0.95, z]}
          />
        );
      })}

      <Label position={[0, 2.2, -1]}>
        SOLAR ARRAY ({totalCount} {totalCount === 1 ? "PANEL" : "PANELS"})
      </Label>

      <Label position={[0, 1.65, 0.5]}>
        GENERATION: {formatWatts(generation)}
      </Label>
    </group>
  );
}

// --------------------------------
// Equipment
// --------------------------------

function Equipment({
  position,
  title,
  color,
  subtitle,
  batterySoc,
  showBattery = false,
  metric,
  status,
}) {
  const safeSoc = Math.min(
    100,
    Math.max(0, getNumber(batterySoc))
  );

  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.65, 0]}>
        <boxGeometry args={[1.5, 1.3, 0.8]} />
        <meshStandardMaterial
          color={color}
          metalness={0.35}
          roughness={0.5}
        />
      </mesh>

      <mesh position={[0, 0.7, 0.42]}>
        <boxGeometry args={[0.85, 0.4, 0.025]} />
        <meshStandardMaterial
          color="#0B1726"
          emissive="#0B1726"
        />
      </mesh>

      <Label position={[0, 1.65, 0]}>
        {title}
      </Label>

      <Label position={[0, 0.65, 0.48]}>
        {showBattery
          ? `${safeSoc.toFixed(1)}%`
          : subtitle}
      </Label>

      {showBattery && (
        <mesh position={[0, 0.25, 0.43]}>
          <boxGeometry
            args={[
              Math.max(0.001, 0.72 * safeSoc / 100),
              0.07,
              0.03,
            ]}
          />
          <meshStandardMaterial
            color="#22C55E"
            emissive="#16A34A"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {metric && (
        <Label position={[0, -0.25, 0.55]}>
          {metric}
        </Label>
      )}

      {status && (
        <Label position={[0, -0.65, 0.55]}>
          {status}
        </Label>
      )}
    </group>
  );
}

// --------------------------------
// Home Load
// --------------------------------

function HomeLoad({ position, loadWatts }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <boxGeometry args={[2, 1.6, 1.5]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>

      <mesh
        position={[0, 1.8, 0]}
        rotation={[0, 0, Math.PI / 4]}
      >
        <boxGeometry args={[1.55, 1.55, 1.5]} />
        <meshStandardMaterial color="#475569" />
      </mesh>

      <mesh position={[0, 0.55, 0.77]}>
        <boxGeometry args={[0.4, 0.85, 0.05]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>

      <mesh position={[-0.55, 1.05, 0.77]}>
        <boxGeometry args={[0.35, 0.35, 0.05]} />
        <meshStandardMaterial
          color="#FDE68A"
          emissive="#F59E0B"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh position={[0.55, 1.05, 0.77]}>
        <boxGeometry args={[0.35, 0.35, 0.05]} />
        <meshStandardMaterial
          color="#FDE68A"
          emissive="#F59E0B"
          emissiveIntensity={0.4}
        />
      </mesh>

      <Label position={[0, 2.5, 0]}>
        HOME LOAD
      </Label>

      <Label position={[0, 2.15, 0.8]}>
        LOAD: {formatWatts(loadWatts)}
      </Label>
    </group>
  );
}

// --------------------------------
// Utility Grid
// --------------------------------

function GridEquipment({ gridWatts }) {
  return (
    <group position={[5, 0, -3]}>
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[1.1, 1.1, 0.7]} />
        <meshStandardMaterial color="#64748B" />
      </mesh>

      <Label position={[0, 1.5, 0]}>
        UTILITY GRID
      </Label>

      <Label position={[0, 1.15, 0.5]}>
        IMPORT: {formatWatts(gridWatts)}
      </Label>
    </group>
  );
}

// --------------------------------
// Animated Energy Particles
// --------------------------------

function AnimatedParticle({
  points,
  color,
  watts = 0,
  active = false,
}) {
  const particleRef = useRef();

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        points.map(
          (point) => new THREE.Vector3(...point)
        )
      ),
    [points]
  );

  const speed =
    0.3 + Math.min(1.2, getNumber(watts) / 1000);

  useFrame((state) => {
    if (!particleRef.current || !active) return;

    const progress =
      (state.clock.elapsedTime * speed) % 1;

    particleRef.current.position.copy(
      curve.getPoint(progress)
    );
  });

  if (!active) return null;

  return (
    <>
      <Line
        points={points}
        color={color}
        lineWidth={2}
        transparent
        opacity={0.7}
      />

      <mesh ref={particleRef}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </>
  );
}

// --------------------------------
// Energy Flow Paths
// --------------------------------

const PATHS = {
  solar: [
    [-4.5, 1.3, -1],
    [-3.5, 1.2, -0.5],
    [-2.5, 1, 0],
  ],

  inverter: [
    [-1.7, 0.9, 0],
    [-0.9, 0.9, 0],
    [0, 0.9, 0],
  ],

  batteryCharge: [
    [0.8, 0.9, 0],
    [1.7, 0.9, 0],
    [2.5, 0.9, 0],
  ],

  batteryToHome: [
    [2.5, 0.8, 0],
    [3.5, 0.8, 0],
    [4.3, 0.8, 0],
    [5, 0.8, 0],
  ],

  solarToHome: [
    [0.8, 0.7, 0],
    [3, 0.7, 0],
    [5, 0.7, 0],
    [6.2, 0.7, 0],
    [7.8, 0.7, 0],
  ],

  gridToHome: [
    [5, 0.8, -3],
    [5, 0.8, -1.8],
    [5, 0.8, 0],
    [6.3, 0.8, 0],
    [7.8, 0.8, 0],
  ],
};

// --------------------------------
// Main 3D Scene
// --------------------------------

function Scene({
  sunlightPercent,
  batterySoc,
  isNight,
  panelCount,
  result,
}) {
  const solar = result?.solar ?? {};
  const load = result?.load ?? {};
  const battery = result?.battery ?? {};

  const generation = getNumber(
    solar.generation_watts
  );

  const solarToLoad = getNumber(
    solar.solar_to_load_watts
  );

  const batteryCharge = getNumber(
    solar.battery_charge_watts
  );

  const batteryToLoad = getNumber(
    load.battery_to_load_watts ??
    battery.battery_to_load_watts
  );

  const gridImport = getNumber(
    load.grid_import_watts ??
    result?.grid?.grid_import_watts
  );

  const homeLoad = getNumber(
    load.demand_watts ??
    load.connected_load_watts ??
    load.total_load_watts ??
    load.load_watts ??
    load.home_load_watts ??
    result?.load_analysis?.connected_load_watts ??
    result?.load_analysis?.peak_load_watts ??
    result?.connected_load_watts ??
    result?.load_watts
  );

  const solarActive =
    !isNight &&
    sunlightPercent > 0 &&
    generation > 0;

  const batteryStatus =
    batteryCharge > 0
      ? `CHARGING ${formatWatts(batteryCharge)}`
      : batteryToLoad > 0
        ? `SUPPLYING ${formatWatts(batteryToLoad)}`
        : "STANDBY";

  return (
    <>
      <color
        attach="background"
        args={[
          isNight ? "#101827" : "#B9D7EA",
        ]}
      />

      <ambientLight
        intensity={isNight ? 0.35 : 0.8}
      />

      <directionalLight
        position={[5, 10, 5]}
        intensity={isNight ? 0.25 : 1.5}
        castShadow
      />

      {!isNight && (
        <Sky
          distance={450000}
          sunPosition={[5, 7, -5]}
          turbidity={5}
          rayleigh={1.5}
        />
      )}

      <Sun
        isNight={isNight}
        sunlightPercent={sunlightPercent}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[30, 25]} />
        <meshStandardMaterial
          color={isNight ? "#263449" : "#8DAA91"}
          roughness={1}
        />
      </mesh>

      {/* Solar Array */}

      <SolarArray
        panelCount={panelCount}
        generation={generation}
      />

      {/* DC Combiner */}

      <Equipment
        position={[-2.5, 0, 0]}
        color="#334155"
        title="DC COMBINER"
        subtitle="DC INPUT"
        metric={`INPUT: ${formatWatts(generation)}`}
      />

      {/* Hybrid Inverter */}

      <Equipment
        position={[0, 0, 0]}
        color="#2563EB"
        title="HYBRID INVERTER"
        subtitle="DC / AC"
        metric={`SOLAR TO HOME: ${formatWatts(solarToLoad)}`}
      />

      {/* Battery */}

      <Equipment
        position={[2.5, 0, 0]}
        color="#475569"
        title="BATTERY"
        batterySoc={batterySoc}
        showBattery
        metric={`CHARGE: ${Math.round(
          getNumber(batterySoc)
        )}%`}
        status={batteryStatus}
      />

      {/* AC Distribution */}

      <Equipment
        position={[5, 0, 0]}
        color="#0F766E"
        title="AC DISTRIBUTION"
        subtitle="AC OUTPUT"
        metric={`OUTPUT: ${formatWatts(homeLoad)}`}
      />

      {/* Home and Grid */}

      <HomeLoad
        position={[7.8, 0, 0]}
        loadWatts={homeLoad}
      />

      <GridEquipment
        gridWatts={gridImport}
      />

      {/* Solar Generation */}

      <AnimatedParticle
        points={PATHS.solar}
        color="#FACC15"
        watts={generation}
        active={solarActive}
      />

      {/* Solar to Inverter */}

      <AnimatedParticle
        points={PATHS.inverter}
        color="#38BDF8"
        watts={generation}
        active={solarActive}
      />

      {/* Battery Charging */}

      <AnimatedParticle
        points={PATHS.batteryCharge}
        color="#22C55E"
        watts={batteryCharge}
        active={batteryCharge > 0}
      />

      {/* Battery to Home */}

      <AnimatedParticle
        points={PATHS.batteryToHome}
        color="#F97316"
        watts={batteryToLoad}
        active={batteryToLoad > 0}
      />

      {/* Solar to Home */}

      <AnimatedParticle
        points={PATHS.solarToHome}
        color="#38BDF8"
        watts={solarToLoad}
        active={solarToLoad > 0}
      />

      {/* Grid to Home */}

      <AnimatedParticle
        points={PATHS.gridToHome}
        color="#A78BFA"
        watts={gridImport}
        active={gridImport > 0}
      />

      {/* Shadows */}

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.3}
        scale={20}
        blur={2}
        far={5}
      />

      {/* Camera Controls */}

      <OrbitControls
        makeDefault
        enableDamping
        enablePan
        enableZoom
        minDistance={7}
        maxDistance={25}
        maxPolarAngle={Math.PI / 2.05}
      />
    </>
  );
}

// --------------------------------
// Main Component
// --------------------------------

export default function SolarScene3D({
  sunlightPercent = 75,
  batterySoc = 60,
  isNight = false,
  result = null,
  panelCount = 1,
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "600px",
        borderRadius: 16,
        overflow: "hidden",
        background: "#B9D7EA",
      }}
    >
      <Canvas
        shadows
        camera={{
          position: [11, 9, 15],
          fov: 45,
        }}
        dpr={[1, 2]}
      >
        <Scene
          sunlightPercent={sunlightPercent}
          batterySoc={batterySoc}
          isNight={isNight}
          panelCount={panelCount}
          result={result}
        />
      </Canvas>
    </div>
  );
}
