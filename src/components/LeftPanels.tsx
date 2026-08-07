import ReactECharts from 'echarts-for-react'
import { Panel } from './Panel'
import {
  grainTypeStats,
  staffMetrics,
  summaryMetrics,
} from '../data/mock'

function ringOption(percent: number, color: string) {
  return {
    series: [
      {
        type: 'pie',
        radius: ['68%', '86%'],
        silent: true,
        label: { show: false },
        data: [
          { value: percent, itemStyle: { color } },
          { value: 100 - percent, itemStyle: { color: 'rgba(255,255,255,0.06)' } },
        ],
      },
    ],
    graphic: {
      type: 'text',
      left: 'center',
      top: 'center',
      style: {
        text: `${percent}%`,
        fill: '#fff',
        fontSize: 14,
        fontWeight: 700,
      },
    },
  }
}

export function LeftPanels() {
  const stockOption = {
    tooltip: { trigger: 'item' },
    color: grainTypeStats.map((g) => g.color),
    series: [
      {
        type: 'pie',
        radius: ['52%', '72%'],
        center: ['50%', '50%'],
        label: {
          color: '#9ec9e8',
          formatter: '{b}\n{d}%',
          fontSize: 11,
        },
        labelLine: { lineStyle: { color: 'rgba(61,214,255,0.35)' } },
        data: grainTypeStats.map((g) => ({ name: g.name, value: g.value })),
      },
    ],
  }

  const cards = [
    { label: '仓房数量', value: summaryMetrics.warehouseCount, unit: '栋', icon: '仓' },
    { label: '实际数量', value: summaryMetrics.actualQuantity, unit: '吨', icon: '实' },
    { label: '设计仓容', value: summaryMetrics.designCapacity, unit: '吨', icon: '容' },
    { label: '库点数量', value: summaryMetrics.depotCount, unit: '个', icon: '库' },
  ]

  return (
    <aside className="side">
      <Panel title="数据汇总">
        <div className="summary-grid">
          {cards.map((c) => (
            <div className="summary-card" key={c.label}>
              <div className="summary-card__icon">{c.icon}</div>
              <div>
                <div className="summary-card__label">{c.label}</div>
                <div className="summary-card__value">
                  {c.value.toLocaleString()}
                  <span className="summary-card__unit">{c.unit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="当前存量统计" className="panel--grow">
        <ReactECharts option={stockOption} className="chart-box" opts={{ renderer: 'canvas' }} />
      </Panel>

      <Panel title="作业人员看板">
        <div className="staff-row">
          {(
            [
              ['出勤人数', staffMetrics.attendance, '#3dd6ff'],
              ['仓储作业人数', staffMetrics.storageOps, '#2ee6a8'],
              ['今日离岗人数', staffMetrics.offDuty, '#7aa7ff'],
            ] as const
          ).map(([label, m, color]) => (
            <div className="staff-item" key={label}>
              <ReactECharts
                option={ringOption(m.percent, color)}
                className="staff-item__chart"
                opts={{ renderer: 'canvas' }}
              />
              <div className="staff-item__count">{m.count} 人</div>
              <div className="staff-item__label">{label}</div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="粮食种类">
        <div className="grain-list">
          {grainTypeStats.map((g) => (
            <div className="grain-row" key={g.name}>
              <span>{g.name}</span>
              <div className="grain-row__bar">
                <div
                  className="grain-row__fill"
                  style={{ width: `${g.value}%`, background: g.color }}
                />
              </div>
              <span>{g.value}%</span>
            </div>
          ))}
        </div>
      </Panel>
    </aside>
  )
}
