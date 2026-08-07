import { useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import type { Group, Mesh } from 'three'
import type { SensorPoint, StatusLevel, Warehouse } from '../../types'

const statusColor: Record<StatusLevel, string> = {
  normal: '#2ee6a8',
  warning: '#f5c542',
  abnormal: '#ff5f6d',
}

interface SiloProps {
  warehouse: Warehouse
  selected: boolean
  detailMode: boolean
  selectedSensorId: string | null
  onHover: (w: Warehouse | null, screen?: { x: number; y: number }) => void
  onSelect: (w: Warehouse) => void
  onSelectSensor: (s: SensorPoint) => void
}

export function Silo({
  warehouse,
  selected,
  detailMode,
  selectedSensorId,
  onHover,
  onSelect,
  onSelectSensor,
}: SiloProps) {
  const group = useRef<Group>(null)
  const ring = useRef<Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const color = statusColor[warehouse.status]

  const bodyColor = useMemo(() => {
    if (selected) return '#4ec8ff'
    if (hovered) return '#3aa0d8'
    return '#6f8fa8'
  }, [hovered, selected])

  useFrame((_, dt) => {
    if (ring.current) {
      ring.current.rotation.y += dt * 0.8
    }
  })

  const handlePointer = (e: ThreeEvent<PointerEvent>, enter: boolean) => {
    e.stopPropagation()
    setHovered(enter)
    document.body.style.cursor = enter ? 'pointer' : 'default'
    if (enter) {
      onHover(warehouse, { x: e.clientX, y: e.clientY })
    } else {
      onHover(null)
    }
  }

  return (
    <group ref={group} position={warehouse.position}>
      {/* 底座 */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.15, 1.25, 0.1, 32]} />
        <meshStandardMaterial color="#1a3048" metalness={0.4} roughness={0.7} />
      </mesh>

      {/* 仓体 — 后续可替换为 CAD GLTF */}
      <mesh
        position={[0, 1.4, 0]}
        castShadow
        onPointerOver={(e) => handlePointer(e, true)}
        onPointerOut={(e) => handlePointer(e, false)}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(warehouse)
        }}
      >
        <cylinderGeometry args={[1, 1.05, 2.6, 28]} />
        <meshStandardMaterial
          color={bodyColor}
          metalness={0.55}
          roughness={0.35}
          transparent
          opacity={detailMode && selected ? 0.35 : 0.92}
        />
      </mesh>

      {/* 锥顶 */}
      <mesh position={[0, 3.05, 0]} castShadow>
        <coneGeometry args={[1.08, 0.7, 28]} />
        <meshStandardMaterial color="#8fb4cc" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* 状态光环 */}
      {(hovered || selected) && (
        <mesh ref={ring} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.35, 48]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} />
        </mesh>
      )}

      {/* 摄像头标记 */}
      {warehouse.cameraIds.slice(0, 2).map((id, i) => (
        <mesh key={id} position={[Math.cos(i * Math.PI) * 1.05, 2.2, Math.sin(i * Math.PI) * 1.05]}>
          <boxGeometry args={[0.18, 0.12, 0.18]} />
          <meshStandardMaterial color="#3dd6ff" emissive="#1480b0" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* 名称标签 */}
      <Html position={[0, 3.7, 0]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            color: selected ? '#3dd6ff' : '#cfe9ff',
            fontSize: 12,
            whiteSpace: 'nowrap',
            textShadow: '0 0 6px #021018',
            fontWeight: 600,
          }}
        >
          {warehouse.name}
        </div>
      </Html>

      {/* 内部测温点（点击仓房后展示） */}
      {detailMode &&
        selected &&
        warehouse.sensors.map((s) => (
          <group key={s.id} position={s.position}>
            <mesh
              onClick={(e) => {
                e.stopPropagation()
                onSelectSensor(s)
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer'
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'default'
              }}
            >
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial
                color={statusColor[s.status]}
                emissive={statusColor[s.status]}
                emissiveIntensity={selectedSensorId === s.id ? 1.2 : 0.55}
              />
            </mesh>
            {selectedSensorId === s.id && (
              <Html center distanceFactor={12}>
                <div className="hud-popup hud-popup--interactive" style={{ transform: 'translate(-50%, -120%)' }}>
                  <div className="hud-popup__title">测温点 R{s.row}C{s.col}</div>
                  <div className="hud-popup__row">
                    <span>温度</span>
                    <b>{s.temperature} ℃</b>
                  </div>
                  <div className="hud-popup__row">
                    <span>湿度</span>
                    <b>{s.humidity} %</b>
                  </div>
                  <div className="hud-popup__row">
                    <span>行 / 列</span>
                    <b>
                      {s.row} / {s.col}
                    </b>
                  </div>
                  <div className="hud-popup__row">
                    <span>状态</span>
                    <b className={`status-dot status-dot--${s.status}`}>
                      {s.status === 'normal' ? '正常' : s.status === 'warning' ? '预警' : '异常'}
                    </b>
                  </div>
                </div>
              </Html>
            )}
          </group>
        ))}
    </group>
  )
}
