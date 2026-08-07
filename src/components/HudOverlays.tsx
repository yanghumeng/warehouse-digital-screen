import type { SensorPoint, Warehouse } from '../types'

const statusText = {
  normal: '正常',
  warning: '预警',
  abnormal: '异常',
} as const

interface HoverPopupProps {
  warehouse: Warehouse
  x: number
  y: number
}

/** 悬停仓房信息气泡（对应需求：移动到仓房会弹出仓房信息） */
export function HoverPopup({ warehouse, x, y }: HoverPopupProps) {
  return (
    <div className="hud-popup" style={{ left: x, top: y }}>
      <div className="hud-popup__title">
        {warehouse.name}
        <span className={`status-dot status-dot--${warehouse.status}`}>
          {statusText[warehouse.status]}
        </span>
      </div>
      <div className="hud-popup__row">
        <span>库存数量</span>
        <b>{warehouse.inventoryKg.toLocaleString()} kg</b>
      </div>
      <div className="hud-popup__row">
        <span>保管员</span>
        <b>{warehouse.keeper}</b>
      </div>
      <div className="hud-popup__section">
        <h4>温度</h4>
        <div className="hud-popup__row">
          <span>最高 / 最低 / 平均</span>
          <b>
            {warehouse.temp.max} / {warehouse.temp.min} / {warehouse.temp.avg} ℃
          </b>
        </div>
      </div>
      <div className="hud-popup__section">
        <h4>湿度</h4>
        <div className="hud-popup__row">
          <span>最高 / 最低 / 平均</span>
          <b>
            {warehouse.humidity.max} / {warehouse.humidity.min} / {warehouse.humidity.avg} %
          </b>
        </div>
      </div>
    </div>
  )
}

interface DetailDrawerProps {
  warehouse: Warehouse
  selectedSensor: SensorPoint | null
  onClose: () => void
  onSelectSensor: (s: SensorPoint) => void
}

/** 点击仓房后的粮情详情（温湿度 + 正常/异常） */
export function DetailDrawer({
  warehouse,
  selectedSensor,
  onClose,
  onSelectSensor,
}: DetailDrawerProps) {
  return (
    <aside className="detail-drawer">
      <div className="panel">
        <div className="hud-popup__title">
          {warehouse.name} · 粮情信息
          <button type="button" className="close-btn" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>
        <div className="hud-popup__row">
          <span>所属库区</span>
          <b>{warehouse.areaName}</b>
        </div>
        <div className="hud-popup__row">
          <span>库存</span>
          <b>{warehouse.inventoryKg.toLocaleString()} kg</b>
        </div>
        <div className="hud-popup__row">
          <span>保管员</span>
          <b>{warehouse.keeper}</b>
        </div>
        <div className="hud-popup__row">
          <span>整体状态</span>
          <b className={`status-dot status-dot--${warehouse.status}`}>
            {statusText[warehouse.status]}
          </b>
        </div>

        <div className="hud-popup__section">
          <h4>温度（℃）</h4>
          <div className="hud-popup__row">
            <span>最高 / 最低 / 平均</span>
            <b>
              {warehouse.temp.max} / {warehouse.temp.min} / {warehouse.temp.avg}
            </b>
          </div>
        </div>
        <div className="hud-popup__section">
          <h4>湿度（%）</h4>
          <div className="hud-popup__row">
            <span>最高 / 最低 / 平均</span>
            <b>
              {warehouse.humidity.max} / {warehouse.humidity.min} / {warehouse.humidity.avg}
            </b>
          </div>
        </div>

        <div className="hud-popup__section">
          <h4>测温点（点击查看）</h4>
          <div className="sensor-grid">
            {warehouse.sensors.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`sensor-chip sensor-chip--${s.status}${
                  selectedSensor?.id === s.id ? ' sensor-chip--active' : ''
                }`}
                onClick={() => onSelectSensor(s)}
              >
                R{s.row}C{s.col}
                <br />
                {s.temperature}℃
              </button>
            ))}
          </div>
        </div>

        {selectedSensor && (
          <div className="hud-popup__section">
            <h4>
              测温点 R{selectedSensor.row}C{selectedSensor.col}
            </h4>
            <div className="hud-popup__row">
              <span>温度</span>
              <b>{selectedSensor.temperature} ℃</b>
            </div>
            <div className="hud-popup__row">
              <span>湿度</span>
              <b>{selectedSensor.humidity} %</b>
            </div>
            <div className="hud-popup__row">
              <span>状态</span>
              <b className={`status-dot status-dot--${selectedSensor.status}`}>
                {statusText[selectedSensor.status]}
              </b>
            </div>
          </div>
        )}

        <div className="hud-popup__section">
          <h4>关联摄像头</h4>
          <div className="hud-popup__row">
            <span>本库区接入</span>
            <b>{warehouse.cameraIds.length} 路</b>
          </div>
        </div>
      </div>
    </aside>
  )
}
