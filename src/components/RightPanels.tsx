import { useEffect, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import { Panel } from './Panel'
import { VideoPlayer } from './VideoPlayer'
import {
  capacityTotal,
  capacityUsed,
  inOutRecords,
  monitorShortcuts,
} from '../data/mock'
import type { CameraStream } from '../types'

interface RightPanelsProps {
  focusCameraId?: string | null
}

export function RightPanels({ focusCameraId }: RightPanelsProps) {
  const [active, setActive] = useState<CameraStream>(monitorShortcuts[0])

  useEffect(() => {
    if (!focusCameraId) return
    const found = monitorShortcuts.find((c) => c.id === focusCameraId)
    if (found) setActive(found)
  }, [focusCameraId])

  const capacityPercent = Math.round((capacityUsed / capacityTotal) * 100)
  const capacityOption = {
    series: [
      {
        type: 'pie',
        radius: ['60%', '78%'],
        silent: true,
        label: { show: false },
        data: [
          { value: capacityUsed, itemStyle: { color: '#3dd6ff' } },
          {
            value: capacityTotal - capacityUsed,
            itemStyle: { color: 'rgba(255,255,255,0.06)' },
          },
        ],
      },
    ],
    graphic: {
      type: 'text',
      left: 'center',
      top: 'center',
      style: {
        text: `${capacityPercent}%\n${capacityUsed}/${capacityTotal}`,
        fill: '#d9f0ff',
        fontSize: 14,
        fontWeight: 600,
        align: 'center',
        lineHeight: 20,
      },
    },
  }

  const useLocalCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      })
      const video = document.querySelector(
        '.monitor__player video',
      ) as HTMLVideoElement | null
      if (video) {
        video.srcObject = stream
        await video.play()
      }
    } catch {
      alert('无法打开本机摄像头，请检查浏览器权限')
    }
  }

  return (
    <aside className="side">
      <Panel title="出入库动态">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>净重(吨)</th>
                <th>状态</th>
                <th>类型</th>
                <th>粮食品种</th>
                <th>仓房</th>
              </tr>
            </thead>
            <tbody>
              {inOutRecords.map((r) => (
                <tr key={r.id}>
                  <td>{r.netWeight}</td>
                  <td>{r.status}</td>
                  <td>
                    <span className={r.type === '入库' ? 'tag tag--in' : 'tag tag--out'}>
                      {r.type}
                    </span>
                  </td>
                  <td>{r.grainName}</td>
                  <td>{r.warehouseName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="总仓容分析">
        <ReactECharts
          option={capacityOption}
          className="chart-box chart-box--sm"
          opts={{ renderer: 'canvas' }}
        />
      </Panel>

      <Panel title="实时监控" className="panel--grow">
        <div className="monitor">
          <div className="monitor__layout">
            <div className="monitor__list">
              {monitorShortcuts.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  className={`monitor__cam${active.id === cam.id ? ' monitor__cam--active' : ''}`}
                  onClick={() => setActive(cam)}
                >
                  {cam.name}
                </button>
              ))}
            </div>
            <VideoPlayer camera={active} />
          </div>
          <div className="monitor__meta">
            <span>监控位置：{active.location}</span>
            <strong className={active.status === 'offline' ? 'is-offline' : ''}>
              {active.status === 'running' ? '正常运行' : '离线'}
            </strong>
          </div>
          <div className="monitor__actions">
            <button type="button" className="btn-ghost" onClick={() => void useLocalCamera()}>
              本机摄像头预览
            </button>
          </div>
        </div>
      </Panel>
    </aside>
  )
}
