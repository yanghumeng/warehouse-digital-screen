import { useCallback, useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import { LeftPanels } from './components/LeftPanels'
import { RightPanels } from './components/RightPanels'
import { BottomNav } from './components/BottomNav'
import { WarehouseScene } from './components/scene/WarehouseScene'
import { DetailDrawer, HoverPopup } from './components/HudOverlays'
import { summaryMetrics } from './data/mock'
import type { SensorPoint, Warehouse } from './types'

function App() {
  const [nav, setNav] = useState('city')
  const [hovered, setHovered] = useState<{
    warehouse: Warehouse
    x: number
    y: number
  } | null>(null)
  const [selected, setSelected] = useState<Warehouse | null>(null)
  const [sensor, setSensor] = useState<SensorPoint | null>(null)
  const [focusCameraId, setFocusCameraId] = useState<string | null>(null)

  const onHover = useCallback(
    (w: Warehouse | null, screen?: { x: number; y: number }) => {
      if (!w || !screen || selected) {
        setHovered(null)
        return
      }
      setHovered({ warehouse: w, x: screen.x, y: screen.y })
    },
    [selected],
  )

  const onSelect = useCallback((w: Warehouse) => {
    setSelected(w)
    setSensor(null)
    setHovered(null)
    setFocusCameraId(w.cameraIds[0] ?? null)
  }, [])

  const onBlank = useCallback(() => {
    setSelected(null)
    setSensor(null)
    setHovered(null)
  }, [])

  return (
    <div className="screen">
      <Header inventory={summaryMetrics.realtimeInventory} />

      <div className="screen__body">
        <LeftPanels />

        <main className="center">
          <WarehouseScene
            selectedId={selected?.id ?? null}
            detailMode={Boolean(selected)}
            selectedSensorId={sensor?.id ?? null}
            onHover={onHover}
            onSelect={onSelect}
            onSelectSensor={setSensor}
            onBlankClick={onBlank}
          />

          {hovered && !selected && (
            <HoverPopup warehouse={hovered.warehouse} x={hovered.x} y={hovered.y} />
          )}

          {selected && (
            <DetailDrawer
              warehouse={selected}
              selectedSensor={sensor}
              onClose={onBlank}
              onSelectSensor={setSensor}
            />
          )}
        </main>

        <RightPanels focusCameraId={focusCameraId} />
      </div>

      <BottomNav active={nav} onChange={setNav} />
    </div>
  )
}

export default App
