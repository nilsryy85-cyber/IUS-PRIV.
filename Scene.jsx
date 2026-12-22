import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, ContactShadows } from '@react-three/drei'

const Or = () => <meshStandardMaterial color="#c9a25a" metalness={1} roughness={0.22} />

function Balance({ progress }) {
  const fleau = useRef(), gauche = useRef(), droite = useRef()
  useFrame(({ camera, size }) => {
    const p = progress.current
    const angle = p * Math.PI * 2
    const rayon = (size.width < 700 ? 11 : 7.5) - Math.sin(p * Math.PI) * 1.5
    camera.position.set(Math.sin(angle) * rayon, 1 + Math.sin(p * Math.PI) * 2, Math.cos(angle) * rayon)
    camera.lookAt(0, 0.3, 0)
    const t = Math.sin(p * Math.PI * 4) * 0.14
    fleau.current.rotation.z = t
    for (const [ref, x] of [[gauche, -2], [droite, 2]])
      ref.current.position.set(x * Math.cos(t), 1.8 + x * Math.sin(t), 0)
  })
  const plateau = (ref) => (
    <group ref={ref}>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x / 2, -0.7, 0]} rotation={[0, 0, x * 0.67]}>
          <cylinderGeometry args={[0.012, 0.012, 1.6]} /><Or />
        </mesh>
      ))}
      <mesh position={[0, -1.4, 0]}><cylinderGeometry args={[0.7, 0.45, 0.14, 48]} /><Or /></mesh>
    </group>
  )
  return (
    <group>
      <mesh><cylinderGeometry args={[0.09, 0.16, 3.6, 32]} /><Or /></mesh>
      <mesh position={[0, -1.9, 0]}><cylinderGeometry args={[0.9, 1.1, 0.25, 48]} /><Or /></mesh>
      <mesh position={[0, 2, 0]}><sphereGeometry args={[0.2, 32, 32]} /><Or /></mesh>
      <mesh ref={fleau} position={[0, 1.8, 0]}><boxGeometry args={[4.1, 0.09, 0.12]} /><Or /></mesh>
      {plateau(gauche)}
      {plateau(droite)}
    </group>
  )
}

export default function Scene({ progress }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ fov: 42 }}>
      <color attach="background" args={['#0d142b']} />
      <ambientLight intensity={0.3} />
      <spotLight position={[4, 7, 4]} intensity={120} angle={0.5} penumbra={1} />
      <Environment resolution={256}>
        <Lightformer position={[0, 4, 4]} scale={[8, 3, 1]} intensity={2} />
        <Lightformer position={[-5, 1, -2]} scale={[2, 6, 1]} intensity={3} color="#7f9cff" />
        <Lightformer position={[5, 1, 0]} scale={[2, 5, 1]} intensity={2} color="#ffd9a0" />
      </Environment>
      <Balance progress={progress} />
      <ContactShadows position={[0, -2.03, 0]} opacity={0.6} blur={2.5} scale={10} />
    </Canvas>
  )
}
