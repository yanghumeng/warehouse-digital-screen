export type StatusLevel = 'normal' | 'warning' | 'abnormal'

export interface SensorPoint {
  id: string
  row: number
  col: number
  temperature: number
  humidity: number
  status: StatusLevel
  position: [number, number, number]
}

export interface Warehouse {
  id: string
  name: string
  areaId: string
  areaName: string
  position: [number, number, number]
  inventoryKg: number
  keeper: string
  temp: { max: number; min: number; avg: number }
  humidity: { max: number; min: number; avg: number }
  status: StatusLevel
  sensors: SensorPoint[]
  cameraIds: string[]
}

export interface WarehouseArea {
  id: string
  name: string
  warehouses: Warehouse[]
}

export interface CameraStream {
  id: string
  name: string
  location: string
  status: 'running' | 'offline'
  /** HLS / FLV / MP4 / WebM URL；为空时使用演示流 */
  url: string
  type: 'hls' | 'flv' | 'mp4' | 'demo'
}

export interface InOutRecord {
  id: string
  netWeight: number
  status: string
  type: '入库' | '出库'
  grainName: string
  warehouseName: string
}

export interface SummaryMetrics {
  warehouseCount: number
  actualQuantity: number
  designCapacity: number
  depotCount: number
  realtimeInventory: number
}

export interface StaffMetrics {
  attendance: { percent: number; count: number }
  storageOps: { percent: number; count: number }
  offDuty: { percent: number; count: number }
}

export interface GrainTypeStat {
  name: string
  value: number
  color: string
}
