import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Sky } from '@react-three/drei'
import { Silo } from './Silo'
import { allWarehouses } from '../../data/mock'
import type { SensorPoint, Warehouse } from '../../types'

interface WarehouseSceneProps {
  selectedId: string | null
  detailMode: boolean
  selectedSensorId: string | null
  onHover: (w: Warehouse | null, screen?: { x: number; y: number }) => void
  onSelect: (w: Warehouse) => void
  onSelectSensor: (s: SensorPoint) => void
  onBlankClick: () => void
}

/** 场地地面与简易建筑 — 占位场景，后续用 CAD GLTF 整体替换 */
function SiteGround() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 28]} />
        <meshStandardMaterial color="#0c1e33" metalness={0.1} roughness={0.95} />
      </mesh>

      {/* 道路 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[3.2, 26]} />
        <meshStandardMaterial color="#1a2f45" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[2.4, 36]} />
        <meshStandardMaterial color="#1a2f45" />
      </mesh>

      {/* 办公楼占位 */}
      <mesh position={[-9.5, 0.9, 4]} castShadow>
        <boxGeometry args={[3.2, 1.8, 2.2]} />
        <meshStandardMaterial color="#3d5a73" metalness={0.3} roughness={0.55} />
      </mesh>
      <mesh position={[10, 0.7, -5]} castShadow>
        <boxGeometry args={[2.6, 1.4, 3]} />
        <meshStandardMaterial color="#355066" metalness={0.3} roughness={0.55} />
      </mesh>

      {/* 绿化树占位 */}
      {[-8, -5, 8, 11].map((x, i) => (
        <group key={x} position={[x, 0, i % 2 === 0 ? 6.5 : -6.5]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.8, 8]} />
            <meshStandardMaterial color="#5a3a22" />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.55, 12, 12]} />
            <meshStandardMaterial color="#1f6b4a" />
          </mesh>
        </group>
      ))}

      {/* 水域占位 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -11]} receiveShadow>
        <planeGeometry args={[36, 4]} />
        <meshStandardMaterial
          color="#0a4a6e"
          transparent
          opacity={0.75}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
    </group>
  )
}

function SceneContent(props: WarehouseSceneProps) {
  const warehouses = useMemo(() => allWarehouses, [])

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight
        castShadow
        position={[12, 18, 8]}
        intensity={1.35}
        shadow-mapSize={[2048, 2048]}
      />
      <hemisphereLight args={['#8ecae6', '#0a1a2a', 0.35]} />

      <Sky sunPosition={[80, 40, 20]} turbidity={4} rayleigh={1.2} />

      <SiteGround />

      {warehouses.map((w) => (
        <Silo
          key={w.id}
          warehouse={w}
          selected={props.selectedId === w.id}
          detailMode={props.detailMode}
          selectedSensorId={props.selectedSensorId}
          onHover={props.onHover}
          onSelect={props.onSelect}
          onSelectSensor={props.onSelectSensor}
        />
      ))}

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.45}
        scale={40}
        blur={2.2}
        far={12}
      />

      <OrbitControls
        makeDefault
        enablePan
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 2.15}
        minDistance={8}
        maxDistance={36}
        target={[0, 1, 0]}
      />

      <mesh
        position={[0, -0.5, 0]}
        onClick={(e) => {
          e.stopPropagation()
          props.onBlankClick()
        }}
      >
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  )
}

export function WarehouseScene(props: WarehouseSceneProps) {
  return (
    <div className="center__canvas">
      <Canvas
        shadows
        camera={{ position: [14, 11, 14], fov: 42, near: 0.1, far: 200 }}
        dpr={[1, 1.75]}
        onPointerMissed={props.onBlankClick}
      >
        <Suspense fallback={null}>
          <SceneContent {...props} />
        </Suspense>
      </Canvas>
      <div className="center__hint">
        悬停仓房查看信息 · 点击进入粮情/测温点 · 滚轮缩放 · 拖拽旋转（模型可替换为 CAD GLTF）
      </div>
    </div>
  )
}
