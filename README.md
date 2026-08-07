# 仓库数字大屏

粮库数字孪生监控大屏（React + Three.js + 视频流）。

## 功能对照需求

| 需求 | 实现 |
|------|------|
| 5 个库区三维建模与交互 | 程序化筒仓场景（可替换 CAD GLTF） |
| 悬停仓房弹出信息 | `HoverPopup` |
| 点击仓房显示粮情（温湿度/正常异常） | `DetailDrawer` + 仓体高亮 |
| 点击测温点显示温湿度状态 | 仓内测温点球体 + 气泡 |
| 每库区 7–8 路摄像头视频接口 | `hls.js` / `flv.js` / MP4 + 本机摄像头预览 |
| 左右数据看板 | ECharts 环形图、出入库表、汇总卡片 |

## 启动

```bash
npm install
npm run dev
```

浏览器打开终端提示的本地地址（建议 1920×1080 全屏）。

## 替换 3D 模型（CAD）

1. 将 CAD 导出为 `.gltf` / `.glb`，放到 `public/models/warehouse.glb`
2. 在 `src/components/scene/WarehouseScene.tsx` 中用 `useGLTF` 加载，替换 `SiteGround` 与程序化 `Silo`
3. 仓房点击热点可用空 `mesh` 或模型节点名称绑定 `warehouse.id`

示例：

```tsx
import { useGLTF } from '@react-three/drei'

function CadModel() {
  const { scene } = useGLTF('/models/warehouse.glb')
  return <primitive object={scene} />
}
```

## 接入现场摄像头

编辑 `src/data/mock.ts` 中 `cameras` / `monitorShortcuts`：

- **HLS**：`type: 'hls'`, `url: 'https://xxx/live.m3u8'`
- **HTTP-FLV**：`type: 'flv'`, `url: 'https://xxx/live.flv'`
- **MP4/录像**：`type: 'mp4'`, `url: '/videos/demo.mp4'`

典型链路：摄像头 RTSP → 流媒体网关（如 ZLMediaKit / SRS）→ HLS/FLV → 本页播放。

右侧「本机摄像头预览」可用于本地联调。

## 技术栈

- React 19 + Vite + TypeScript
- `@react-three/fiber` / `@react-three/drei` / `three`
- `echarts` / `echarts-for-react`
- `hls.js` / `flv.js`
