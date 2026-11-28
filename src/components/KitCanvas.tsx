import { Canvas, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, RoundedBox, Text, useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

type KitType = 'Short sleeve' | 'Long sleeve' | 'Home kit' | 'Away kit' | 'Third kit' | 'Training shirt' | 'Full kit';
type Pattern = 'Solid' | 'Stripes' | 'Vertical stripes' | 'Horizontal stripes' | 'Diagonal stripes' | 'Geometric' | 'Lightning' | 'Abstract graphics';

type KitCanvasProps = {
  body: string;
  secondary: string;
  sleeves: string;
  collar: string;
  shoulders: string;
  sidePanel: string;
  shorts: string;
  socks: string;
  textColor: string;
  numberColor: string;
  pattern: Pattern;
  patternIntensity: number;
  kitType: KitType;
  playerName: string;
  playerNumber: string;
  teamName: string;
  logo: string | null;
  rotation: number;
  autoRotate: boolean;
  zoom: number;
};

function makePatternTexture(color: string, secondary: string, pattern: Pattern, intensity: number): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.fillStyle = color;
  context.fillRect(0, 0, 512, 512);

  if (pattern === 'Solid') {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  context.globalAlpha = intensity;
  context.fillStyle = secondary;
  context.strokeStyle = secondary;

  if (pattern === 'Stripes' || pattern === 'Vertical stripes') {
    context.lineWidth = 1;
    for (let x = 0; x < 512; x += 64) context.fillRect(x, 0, 28, 512);
  } else if (pattern === 'Horizontal stripes') {
    for (let y = 0; y < 512; y += 64) context.fillRect(0, y, 512, 28);
  } else if (pattern === 'Diagonal stripes') {
    context.lineWidth = 28;
    for (let x = -512; x < 1024; x += 70) {
      context.save();
      context.translate(x, 0);
      context.rotate(-0.5);
      context.fillRect(0, -100, 28, 800);
      context.restore();
    }
  } else if (pattern === 'Geometric' || pattern === 'Abstract graphics') {
    for (let x = 0; x < 512; x += 80) {
      for (let y = 0; y < 512; y += 80) {
        context.beginPath();
        context.arc(x + 40, y + 40, 18, 0, Math.PI * 2);
        context.fill();
      }
    }
  } else if (pattern === 'Lightning') {
    context.beginPath();
    context.moveTo(120, 0);
    context.lineTo(280, 0);
    context.lineTo(200, 180);
    context.lineTo(360, 180);
    context.lineTo(100, 512);
    context.lineTo(160, 280);
    context.lineTo(0, 280);
    context.closePath();
    context.fill();
  }

  context.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function JerseyMaterial({ color, secondary, pattern, intensity }: { color: string; secondary: string; pattern: Pattern; intensity: number }) {
  const texture = useMemo(() => makePatternTexture(color, secondary, pattern, intensity), [color, secondary, pattern, intensity]);

  useEffect(() => () => texture?.dispose(), [texture]);

  if (texture) {
    return <meshStandardMaterial map={texture} color={color} roughness={0.75} metalness={0.05} />;
  }
  return <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />;
}

function LogoDecal({ logo }: { logo: string }) {
  const texture = useTexture(logo);
  return (
    <mesh position={[-0.44, 0.34, 0.25]}>
      <planeGeometry args={[0.22, 0.22]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  );
}

function Jersey({
  body,
  secondary,
  sleeves,
  collar,
  shoulders,
  sidePanel,
  shorts,
  socks,
  textColor,
  numberColor,
  pattern,
  patternIntensity,
  kitType,
  playerName,
  playerNumber,
  teamName,
  logo,
  rotation,
}: KitCanvasProps) {
  const group = useRef<THREE.Group>(null);
  const showShorts = kitType === 'Full kit';
  const sleeveScale = kitType === 'Long sleeve' ? 1.55 : kitType === 'Short sleeve' || kitType === 'Training shirt' ? 0.78 : 1;

  return (
    <group ref={group} position={[0, showShorts ? 0.1 : 0, 0]} rotation={[0, rotation, 0]}>
      {/* Main jersey body */}
      <RoundedBox args={[1.55, 2.25, 0.46]} radius={0.18} smoothness={4} position={[0, 0.32, 0]} castShadow>
        <JerseyMaterial color={body} secondary={secondary} pattern={pattern} intensity={patternIntensity} />
      </RoundedBox>

      {/* Collar */}
      <mesh position={[0, 1.33, 0]}>
        <torusGeometry args={[0.22, 0.07, 12, 32, Math.PI * 1.75]} />
        <meshStandardMaterial color={collar} roughness={0.72} />
      </mesh>

      {/* Left sleeve */}
      <mesh position={[-0.96, 0.56, 0]} rotation={[0, 0, -0.24]} scale={[0.48, sleeveScale, 0.52]} castShadow>
        <capsuleGeometry args={[0.42, 1.2, 8, 16]} />
        <meshStandardMaterial color={sleeves} roughness={0.82} />
      </mesh>

      {/* Right sleeve */}
      <mesh position={[0.96, 0.56, 0]} rotation={[0, 0, 0.24]} scale={[0.48, sleeveScale, 0.52]} castShadow>
        <capsuleGeometry args={[0.42, 1.2, 8, 16]} />
        <meshStandardMaterial color={sleeves} roughness={0.82} />
      </mesh>

      {/* Side panel overlay */}
      <mesh position={[0, 0.74, 0.25]} scale={[0.9, 0.65, 0.04]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color={sidePanel} roughness={0.75} transparent opacity={0.72} />
      </mesh>

      {/* Shoulder stripe */}
      <mesh position={[0, 0.18, 0.26]} scale={[0.12, 1.65, 0.04]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color={shoulders} roughness={0.7} transparent opacity={0.55} />
      </mesh>

      {/* Logo decal */}
      {logo && <LogoDecal logo={logo} />}

      {/* Team name text */}
      <Text position={[0, 0.72, 0.27]} fontSize={0.12} color={textColor} anchorX="center" anchorY="middle" maxWidth={1.1}>
        {teamName || 'KNEAN SPORTS'}
      </Text>

      {/* Player number */}
      <Text position={[0, 0.18, 0.27]} fontSize={0.58} color={numberColor} anchorX="center" anchorY="middle">
        {playerNumber || '10'}
      </Text>

      {/* Player name */}
      <Text position={[0, -0.62, 0.27]} fontSize={0.1} color={textColor} anchorX="center" anchorY="middle" letterSpacing={0.08}>
        {playerName || 'PLAYER NAME'}
      </Text>

      {/* Shorts + socks for full kit */}
      {showShorts && (
        <>
          <mesh position={[-0.42, -1.18, 0]} scale={[0.42, 0.7, 0.34]} castShadow>
            <capsuleGeometry args={[0.45, 0.8, 8, 16]} />
            <meshStandardMaterial color={shorts} roughness={0.84} />
          </mesh>
          <mesh position={[0.42, -1.18, 0]} scale={[0.42, 0.7, 0.34]} castShadow>
            <capsuleGeometry args={[0.45, 0.8, 8, 16]} />
            <meshStandardMaterial color={shorts} roughness={0.84} />
          </mesh>
          <mesh position={[-0.42, -1.8, 0]} scale={[0.16, 0.7, 0.16]} castShadow>
            <capsuleGeometry args={[0.45, 0.8, 8, 16]} />
            <meshStandardMaterial color={socks} roughness={0.86} />
          </mesh>
          <mesh position={[0.42, -1.8, 0]} scale={[0.16, 0.7, 0.16]} castShadow>
            <capsuleGeometry args={[0.45, 0.8, 8, 16]} />
            <meshStandardMaterial color={socks} roughness={0.86} />
          </mesh>
        </>
      )}
    </group>
  );
}

function CameraRig({ zoom }: { zoom: number }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(0, 0.15, zoom);
    camera.lookAt(0, 0, 0);
  }, [camera, zoom]);
  return null;
}

export function KitCanvas(props: KitCanvasProps) {
  return (
    <Canvas camera={{ position: [0, 0.15, props.zoom], fov: 36 }} shadows dpr={[1, 2]}>
      <color attach="background" args={['#1a1d20']} />
      <fog attach="fog" args={['#1a1d20', 8, 18]} />

      {/* Lighting */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
      <spotLight position={[4, 6, 5]} angle={0.4} penumbra={0.8} intensity={60} castShadow shadow-mapSize={[1024, 1024]} />
      <spotLight position={[-5, 3, 4]} angle={0.5} penumbra={1} intensity={30} color="#b7ffc9" />
      <pointLight position={[0, -2, 4]} intensity={15} distance={10} />

      <Environment preset="studio" />

      <CameraRig zoom={props.zoom} />
      <Jersey {...props} />

      {/* Ground shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <circleGeometry args={[3.5, 64]} />
        <shadowMaterial opacity={0.4} />
      </mesh>

      <OrbitControls
        enablePan={false}
        minDistance={3.2}
        maxDistance={6.8}
        autoRotate={props.autoRotate}
        autoRotateSpeed={0.7}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}

export type { KitType, Pattern };
