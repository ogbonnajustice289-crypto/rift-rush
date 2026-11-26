import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Sparkles } from '@react-three/drei'
import { Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Gauge, Pause, Play, RotateCcw, Zap } from 'lucide-react'

type GameMode = 'menu' | 'racing' | 'paused'
type Controls = { forward: boolean; reverse: boolean; left: boolean; right: boolean; boost: boolean }
type Telemetry = { speed: number; boosting: boolean }

const initialControls: Controls = { forward: false, reverse: false, left: false, right: false, boost: false }

export default function App() {
  const [mode, setMode] = useState<GameMode>('menu')
  const [telemetry, setTelemetry] = useState<Telemetry>({ speed: 0, boosting: false })
  const start = () => setMode('racing')
  const pause = () => setMode((current) => current === 'racing' ? 'paused' : current)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Escape') setMode((current) => current === 'racing' ? 'paused' : current === 'paused' ? 'racing' : current)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main className="game-shell">
      <Canvas className="game-canvas" shadows dpr={[1, 1.7]} camera={{ position: [0, 5, 11], fov: 62 }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <color attach="background" args={['#05070d']} />
        <fog attach="fog" args={['#070a14', 38, 125]} />
        <ambientLight intensity={0.65} />
        <hemisphereLight args={['#7deaff', '#120d2b', 0.7]} />
        <directionalLight position={[12, 20, 7]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[0, 8, 0]} color="#563cff" intensity={18} distance={65} />
        <Environment preset="night" />
        <Physics gravity={[0, 0, 0]}>
          <Track />
          <City />
          <HoverCar active={mode === 'racing'} onTelemetry={setTelemetry} />
        </Physics>
        <Sparkles count={130} scale={[90, 22, 90]} size={1.7} speed={0.18} color="#73cfff" />
      </Canvas>

      {mode === 'menu' && <MainMenu onPlay={start} />}
      {(mode === 'racing' || mode === 'paused') && <RaceHud telemetry={telemetry} onPause={pause} />}
      {mode === 'paused' && <PauseMenu onResume={start} onRestart={() => { setTelemetry({ speed: 0, boosting: false }); setMode('menu') }} />}
      <div className="build-tag">RIFT RUSH <span> // PRE-ALPHA 0.1</span></div>
    </main>
  )
}

function MainMenu({ onPlay }: { onPlay: () => void }) {
  return (
    <section className="menu-screen">
      <header className="topbar">
        <div className="brand-mark"><span className="brand-glyph">R</span><span>RIFT<span className="brand-light">/</span>RUSH</span></div>
        <div className="topbar-status"><span className="status-dot" /> SYSTEMS ONLINE <span className="status-divider">/</span> SECTOR 07</div>
        <button className="sound-button" aria-label="Sound settings"><span className="sound-bars"><i /><i /><i /><i /></span><span>AUDIO</span></button>
      </header>
      <div className="hero-copy">
        <div className="eyebrow"><span /> ANTI-GRAVITY RACING // 2098</div>
        <h1>BREAK<br />THE <span>LIMIT.</span></h1>
        <p className="tagline">OWN THE RIFT.</p>
        <p className="hero-description">The city is your circuit. The edge is your home.<br />Push past the known and leave gravity behind.</p>
        <button className="play-button" onClick={onPlay}><span className="play-icon"><Play size={16} fill="currentColor" /></span><span>ENTER THE RIFT<small>START FREE RACE</small></span><span className="play-arrow">↗</span></button>
        <div className="menu-footnote"><span className="pulse-dot" /> NEON DISTRICT <span className="foot-divider">—</span> PRACTICE RUN</div>
      </div>
      <div className="hero-right-label"><span>01</span> / 05 <i /></div>
      <footer className="menu-footer"><span>© 2098 RIFT RUSH INDUSTRIES</span><div className="footer-center"><span>BREAK THE LIMIT.</span><span>OWN THE RIFT.</span></div><span>BUILD 0.1.0 <b>●</b></span></footer>
      <div className="menu-vignette" />
    </section>
  )
}

function RaceHud({ telemetry, onPause }: { telemetry: Telemetry; onPause: () => void }) {
  const speed = Math.round(telemetry.speed * 3.6)
  const fill = Math.min(100, speed / 3.2)
  return (
    <div className="race-hud">
      <div className="race-topline"><div className="race-brand"><span className="brand-glyph small">R</span> RIFT<span className="brand-light">/</span>RUSH <span className="race-separator">//</span> <small>NEON DISTRICT</small></div><div className="lap-chip"><span className="status-dot" /> PRACTICE RUN <span>·</span> 01 / 01</div><button className="pause-button" onClick={onPause} aria-label="Pause race"><Pause size={17} /> <span>PAUSE</span></button></div>
      <div className="hud-bottom"><div className="controls-card"><div className="hud-label">PILOT INPUT <span>· LIVE</span></div><div className="key-guide"><div className="key-cluster"><kbd><ArrowUp size={13} /></kbd><div><kbd><ArrowLeft size={13} /></kbd><kbd><ArrowDown size={13} /></kbd><kbd><ArrowRight size={13} /></kbd></div></div><div className="key-labels"><span>WASD <i>STEER / THROTTLE</i></span><span><kbd className="key-wide">SHIFT</kbd> <i>NITRO</i></span><span><kbd className="key-wide">ESC</kbd> <i>PAUSE</i></span></div></div></div>
        <div className="speed-panel"><div className="speed-head"><span><Gauge size={13} /> VELOCITY</span><span className={telemetry.boosting ? 'boost-live' : ''}><Zap size={13} fill="currentColor" /> {telemetry.boosting ? 'OVERDRIVE' : 'NITRO READY'}</span></div><div className="speed-readout"><strong>{String(speed).padStart(3, '0')}</strong><span>KM/H</span></div><div className="speed-track"><i style={{ width: `${fill}%` }} className={telemetry.boosting ? 'boost-meter' : ''} /></div><div className="speed-ticks"><span>0</span><span>100</span><span>200</span><span>300</span></div></div>
      </div>
      <div className="race-tip">W <span>ACCELERATE</span> <b>·</b> SHIFT <span>NITRO BOOST</span></div>
    </div>
  )
}

function PauseMenu({ onResume, onRestart }: { onResume: () => void; onRestart: () => void }) {
  return <div className="pause-overlay"><div className="pause-card"><div className="eyebrow"><span /> RACE PAUSED</div><h2>TAKE A<br /><i>BREATHER.</i></h2><p>The rift will wait. The leaderboard won't.</p><button className="play-button compact" onClick={onResume}><span className="play-icon"><Play size={15} fill="currentColor" /></span><span>RESUME RACE<small>BACK TO THE CIRCUIT</small></span><span className="play-arrow">↗</span></button><button className="restart-button" onClick={onRestart}><RotateCcw size={14} /> RETURN TO MAIN MENU</button><div className="pause-hint">PRESS <kbd>ESC</kbd> TO RESUME</div></div></div>
}

function HoverCar({ active, onTelemetry }: { active: boolean; onTelemetry: (value: Telemetry) => void }) {
  const body = useRef<RapierRigidBody>(null)
  const controls = useRef<Controls>({ ...initialControls })
  const velocity = useRef(0)
  const yaw = useRef(0)
  const lastTelemetry = useRef(0)
  const { camera } = useThree()
  const forward = useRef(new THREE.Vector3())
  const desiredCamera = useRef(new THREE.Vector3())
  const lookTarget = useRef(new THREE.Vector3())

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault()
      if (event.code === 'KeyW' || event.code === 'ArrowUp') controls.current.forward = true
      if (event.code === 'KeyS' || event.code === 'ArrowDown') controls.current.reverse = true
      if (event.code === 'KeyA' || event.code === 'ArrowLeft') controls.current.left = true
      if (event.code === 'KeyD' || event.code === 'ArrowRight') controls.current.right = true
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') controls.current.boost = true
    }
    const up = (event: KeyboardEvent) => {
      if (event.code === 'KeyW' || event.code === 'ArrowUp') controls.current.forward = false
      if (event.code === 'KeyS' || event.code === 'ArrowDown') controls.current.reverse = false
      if (event.code === 'KeyA' || event.code === 'ArrowLeft') controls.current.left = false
      if (event.code === 'KeyD' || event.code === 'ArrowRight') controls.current.right = false
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') controls.current.boost = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04)
    const input = controls.current
    const accelerating = active && input.forward
    const braking = active && input.reverse
    const boosting = active && input.boost && velocity.current > 1
    if (accelerating) velocity.current += 23 * dt
    else velocity.current -= (velocity.current > 0 ? 4.2 : 8) * dt
    if (braking) velocity.current -= 30 * dt
    velocity.current = THREE.MathUtils.clamp(velocity.current, -7, boosting ? 62 : 43)
    const steer = (active && input.left ? 1 : 0) - (active && input.right ? 1 : 0)
    const speedFactor = THREE.MathUtils.clamp(Math.abs(velocity.current) / 8, 0.15, 1)
    yaw.current += steer * 1.65 * speedFactor * dt * (velocity.current < 0 ? -1 : 1)

    const position = body.current?.translation()
    if (!position || !body.current) return
    forward.current.set(Math.sin(yaw.current), 0, -Math.cos(yaw.current))
    const next = new THREE.Vector3(position.x, 0.68 + Math.sin(state.clock.elapsedTime * 3.1) * 0.055, position.z)
    next.addScaledVector(forward.current, velocity.current * dt)
    body.current.setNextKinematicTranslation(next)
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw.current)
    body.current.setNextKinematicRotation(rotation)

    desiredCamera.current.set(next.x, next.y + 3.6, next.z).addScaledVector(forward.current, -8.5)
    camera.position.lerp(desiredCamera.current, 1 - Math.exp(-4.2 * dt))
    lookTarget.current.set(next.x, next.y + 0.35, next.z).addScaledVector(forward.current, 3.4)
    camera.lookAt(lookTarget.current)
    camera.rotateZ(-steer * Math.min(Math.abs(velocity.current) / 70, 0.035))

    if (state.clock.elapsedTime - lastTelemetry.current > 0.08) {
      onTelemetry({ speed: Math.abs(velocity.current), boosting })
      lastTelemetry.current = state.clock.elapsedTime
    }
  })

  return (
    <RigidBody ref={body} type="kinematicPosition" colliders="cuboid" position={[0, 0.68, 24]} friction={0} restitution={0.15}>
      <group>
        <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
          <boxGeometry args={[1.8, 0.42, 3.5]} /><meshStandardMaterial color="#087bce" metalness={0.82} roughness={0.22} emissive="#063b85" emissiveIntensity={0.5} />
        </mesh>
        <mesh castShadow position={[0, 0.42, -0.2]}>
          <boxGeometry args={[1.27, 0.48, 1.58]} /><meshPhysicalMaterial color="#071526" metalness={0.6} roughness={0.12} clearcoat={1} emissive="#0a3971" emissiveIntensity={0.38} />
        </mesh>
        <mesh position={[0, 0.45, -0.2]}>
          <boxGeometry args={[1.12, 0.3, 1.28]} /><meshPhysicalMaterial color="#152b48" metalness={0.74} roughness={0.12} transparent opacity={0.9} />
        </mesh>
        <mesh castShadow position={[0, 0.19, -1.32]}><boxGeometry args={[1.12, 0.18, 0.62]} /><meshStandardMaterial color="#19dfff" metalness={0.6} emissive="#04cfff" emissiveIntensity={3.5} /></mesh>
        <mesh castShadow position={[0, 0.14, 1.62]}><boxGeometry args={[1.55, 0.18, 0.28]} /><meshStandardMaterial color="#e3239a" emissive="#e3239a" emissiveIntensity={2.4} /></mesh>
        {[-1, 1].map((side) => <group key={side} position={[side * 0.95, -0.08, 0.1]}>
          <mesh castShadow><boxGeometry args={[0.34, 0.17, 1.1]} /><meshStandardMaterial color="#14344c" metalness={0.75} roughness={0.25} /></mesh>
          <mesh position={[0, -0.18, -0.24]}><sphereGeometry args={[0.25, 16, 12]} /><meshBasicMaterial color="#00dfff" /></mesh>
          <pointLight position={[0, -0.2, -0.2]} color="#00cfff" intensity={2} distance={3} />
        </group>)}
        <mesh position={[0, 0.08, -2.05]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.48, 1.25, 24, 1, true]} /><meshBasicMaterial color="#08ccff" transparent opacity={0.45} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
        <pointLight position={[0, 0, -1.7]} color="#00cfff" intensity={boostingLight(controls.current.boost)} distance={5} />
        <mesh position={[0, -0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.8, 32]} /><meshBasicMaterial color="#007dff" transparent opacity={0.18} /></mesh>
      </group>
    </RigidBody>
  )
}

function boostingLight(boost: boolean) { return boost ? 5 : 2 }

function Track() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><ringGeometry args={[21.4, 28.6, 160]} /><meshStandardMaterial color="#151a2a" metalness={0.82} roughness={0.34} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}><ringGeometry args={[21.1, 21.35, 160]} /><meshBasicMaterial color="#00d9ff" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><ringGeometry args={[28.65, 28.9, 160]} /><meshBasicMaterial color="#a236ff" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}><ringGeometry args={[24.7, 25.05, 160]} /><meshBasicMaterial color="#41506a" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}><circleGeometry args={[130, 96]} /><meshStandardMaterial color="#080b13" roughness={0.9} /></mesh>
    {Array.from({ length: 32 }, (_, i) => {
      const angle = (i / 32) * Math.PI * 2
      const x = Math.cos(angle) * 25
      const z = Math.sin(angle) * 25
      return <group key={i} position={[x, 0, z]} rotation={[0, -angle, 0]}>
        <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.12, 0.05, 0.72]} /><meshBasicMaterial color={i % 2 ? '#0abce6' : '#7751ff'} transparent opacity={0.65} /></mesh>
      </group>
    })}
    <mesh position={[0, 0.03, 24.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7.2, 0.7]} /><meshBasicMaterial color="#d8f8ff" /></mesh>
    <gridHelper args={[220, 90, '#101e34', '#0b1321']} position={[0, -0.13, 0]} />
    <hemisphereLight args={['#142f52', '#070914', 0.45]} />
  </group>
}

function City() {
  const buildings = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2
    const radius = 35 + (i % 4) * 3.4
    const height = 8 + ((i * 17) % 17)
    return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius, height, width: 3 + (i % 3) * 1.3, color: i % 3 === 0 ? '#1b0e38' : '#0b1c31', accent: i % 2 ? '#00cfff' : '#8b36ff' }
  })
  return <group>
    {buildings.map((building, i) => <group key={i} position={[building.x, 0, building.z]}>
      <mesh position={[0, building.height / 2, 0]} castShadow receiveShadow><boxGeometry args={[building.width, building.height, building.width * 0.8]} /><meshStandardMaterial color={building.color} metalness={0.7} roughness={0.38} /></mesh>
      <mesh position={[0, building.height * 0.55, building.width * 0.405]}><boxGeometry args={[building.width * 0.76, 0.13, 0.04]} /><meshBasicMaterial color={building.accent} transparent opacity={0.82} /></mesh>
      <mesh position={[0, building.height + 0.12, 0]}><boxGeometry args={[0.07, 0.25, 0.07]} /><meshBasicMaterial color={building.accent} /></mesh>
      <pointLight position={[0, building.height * 0.65, 0]} color={building.accent} intensity={1.1} distance={9} />
    </group>)}
    {Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2
      return <group key={`arch-${i}`} position={[Math.cos(angle) * 25, 0, Math.sin(angle) * 25]} rotation={[0, -angle, 0]}>
        <mesh position={[0, 5.3, 0]}><torusGeometry args={[5.2, 0.12, 8, 48, Math.PI]} /><meshBasicMaterial color={i % 2 ? '#00dfff' : '#944cff'} /></mesh>
        <pointLight position={[0, 3.5, 0]} color={i % 2 ? '#00dfff' : '#944cff'} intensity={4} distance={12} />
      </group>
    })}
  </group>
}
