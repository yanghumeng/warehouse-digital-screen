import type {
  CameraStream,
  GrainTypeStat,
  InOutRecord,
  SensorPoint,
  StaffMetrics,
  SummaryMetrics,
  Warehouse,
  WarehouseArea,
} from '../types'

function buildSensors(seed: number): SensorPoint[] {
  const sensors: SensorPoint[] = []
  let i = 0
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const temperature = 18 + ((seed + i * 7) % 20) + (i % 3)
      const humidity = 55 + ((seed + i * 5) % 35)
      const status =
        temperature > 35 || humidity > 85
          ? 'abnormal'
          : temperature > 30 || humidity > 80
            ? 'warning'
            : 'normal'
      sensors.push({
        id: `s-${seed}-${row}-${col}`,
        row: row + 1,
        col: col + 1,
        temperature: Number(temperature.toFixed(1)),
        humidity: Number(humidity.toFixed(1)),
        status,
        position: [
          (col - 1) * 0.35,
          0.4 + row * 0.55,
          (row % 2 === 0 ? 0.15 : -0.15),
        ],
      })
      i++
    }
  }
  return sensors
}

function makeWarehouse(
  id: string,
  name: string,
  areaId: string,
  areaName: string,
  position: [number, number, number],
  seed: number,
): Warehouse {
  const sensors = buildSensors(seed)
  const temps = sensors.map((s) => s.temperature)
  const hums = sensors.map((s) => s.humidity)
  const hasAbnormal = sensors.some((s) => s.status === 'abnormal')
  const hasWarning = sensors.some((s) => s.status === 'warning')

  return {
    id,
    name,
    areaId,
    areaName,
    position,
    inventoryKg: 8000 + seed * 1300,
    keeper: ['张立', '李明', '王芳', '赵强', '陈伟'][seed % 5],
    temp: {
      max: Math.max(...temps),
      min: Math.min(...temps),
      avg: Number((temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)),
    },
    humidity: {
      max: Math.max(...hums),
      min: Math.min(...hums),
      avg: Number((hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1)),
    },
    status: hasAbnormal ? 'abnormal' : hasWarning ? 'warning' : 'normal',
    sensors,
    cameraIds: Array.from({ length: 8 }, (_, i) => `${areaId}-cam-${i + 1}`),
  }
}

/** 5 个库区，后续可替换为 CAD 导出的 GLTF 模型坐标 */
export const warehouseAreas: WarehouseArea[] = [
  {
    id: 'area-1',
    name: '一号库区',
    warehouses: [
      makeWarehouse('w-q1', 'Q1仓房', 'area-1', '一号库区', [-6, 0, -2], 1),
      makeWarehouse('w-q2', 'Q2仓房', 'area-1', '一号库区', [-3.5, 0, -2], 2),
    ],
  },
  {
    id: 'area-2',
    name: '二号库区',
    warehouses: [
      makeWarehouse('w-n1', '南域1号仓', 'area-2', '二号库区', [-1, 0, 1], 3),
      makeWarehouse('w-n2', '南域2号仓', 'area-2', '二号库区', [1.5, 0, 1], 4),
    ],
  },
  {
    id: 'area-3',
    name: '三号库区',
    warehouses: [
      makeWarehouse('w-b1', '北仓A', 'area-3', '三号库区', [4, 0, -1.5], 5),
    ],
  },
  {
    id: 'area-4',
    name: '四号库区',
    warehouses: [
      makeWarehouse('w-b2', '北仓B', 'area-4', '四号库区', [6.5, 0, -1.5], 6),
      makeWarehouse('w-b3', '北仓C', 'area-4', '四号库区', [4, 0, 1.8], 7),
    ],
  },
  {
    id: 'area-5',
    name: '五号库区',
    warehouses: [
      makeWarehouse('w-e1', '东仓1号', 'area-5', '五号库区', [6.5, 0, 1.8], 8),
      makeWarehouse('w-e2', '东仓2号', 'area-5', '五号库区', [-6, 0, 1.5], 9),
    ],
  },
]

export const allWarehouses = warehouseAreas.flatMap((a) => a.warehouses)

export const summaryMetrics: SummaryMetrics = {
  warehouseCount: allWarehouses.length,
  actualQuantity: 2074960,
  designCapacity: 3200000,
  depotCount: 5,
  realtimeInventory: 2074960,
}

export const staffMetrics: StaffMetrics = {
  attendance: { percent: 84, count: 38 },
  storageOps: { percent: 100, count: 9 },
  offDuty: { percent: 0, count: 0 },
}

export const grainTypeStats: GrainTypeStat[] = [
  { name: '小麦', value: 42, color: '#3dd6ff' },
  { name: '稻谷', value: 28, color: '#2ee6a8' },
  { name: '玉米', value: 18, color: '#f5c542' },
  { name: '大豆', value: 12, color: '#7aa7ff' },
]

export const capacityUsed = 134
export const capacityTotal = 458

export const inOutRecords: InOutRecord[] = [
  { id: '1', netWeight: 32.5, status: '已完成', type: '入库', grainName: '小麦', warehouseName: 'Q1仓房' },
  { id: '2', netWeight: 18.2, status: '进行中', type: '出库', grainName: '稻谷', warehouseName: '南域1号仓' },
  { id: '3', netWeight: 45.0, status: '已完成', type: '入库', grainName: '玉米', warehouseName: '北仓A' },
  { id: '4', netWeight: 12.8, status: '待检', type: '入库', grainName: '大豆', warehouseName: '东仓1号' },
  { id: '5', netWeight: 26.4, status: '已完成', type: '出库', grainName: '小麦', warehouseName: 'Q2仓房' },
  { id: '6', netWeight: 9.6, status: '进行中', type: '出库', grainName: '稻谷', warehouseName: '北仓B' },
]

/**
 * 摄像头列表：每个库区约 7-8 路。
 * url 可换成现场 HLS(m3u8) / HTTP-FLV / MP4 地址。
 * demo 类型使用公开演示 HLS。
 */
const demoHls =
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'

export const cameras: CameraStream[] = warehouseAreas.flatMap((area, ai) => {
  const count = 7 + (ai % 2) // 7 或 8
  return Array.from({ length: count }, (_, i) => ({
    id: `${area.id}-cam-${i + 1}`,
    name: i === 0 ? `${area.name}正门` : `${area.name}${i}号点位`,
    location: `${area.name} · 监控位 ${i + 1}`,
    status: i === count - 1 && ai === 4 ? 'offline' : 'running',
    url: demoHls,
    type: 'hls' as const,
  }))
})

/** 右侧快捷监控列表（展示用） */
export const monitorShortcuts: CameraStream[] = [
  {
    id: 'gate',
    name: '粮库正门',
    location: '正门左侧岗亭',
    status: 'running',
    url: demoHls,
    type: 'hls',
  },
  ...cameras.filter((_, i) => i % 3 === 0).slice(0, 5),
]
