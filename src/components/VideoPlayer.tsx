import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import flvjs from 'flv.js'
import type { CameraStream } from '../types'

interface VideoPlayerProps {
  camera: CameraStream
}

/**
 * 支持 HLS / HTTP-FLV / 原生 MP4。
 * 现场摄像头通常：RTSP → 流媒体网关 → HLS/FLV，再填入 camera.url。
 */
export function VideoPlayer({ camera }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    let hls: Hls | null = null
    let flvPlayer: ReturnType<typeof flvjs.createPlayer> | null = null
    let cancelled = false

    setError(null)
    setLoading(true)

    const onReady = () => {
      if (!cancelled) setLoading(false)
    }
    const onErr = (msg: string) => {
      if (!cancelled) {
        setLoading(false)
        setError(msg)
      }
    }

    const attach = async () => {
      if (camera.status === 'offline') {
        onErr('摄像头离线')
        return
      }

      const url = camera.url
      const type = camera.type

      try {
        if (type === 'hls' || url.includes('.m3u8')) {
          if (el.canPlayType('application/vnd.apple.mpegurl')) {
            el.src = url
            await el.play().catch(() => undefined)
            onReady()
          } else if (Hls.isSupported()) {
            hls = new Hls({ enableWorker: true, lowLatencyMode: true })
            hls.loadSource(url)
            hls.attachMedia(el)
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              void el.play().catch(() => undefined)
              onReady()
            })
            hls.on(Hls.Events.ERROR, (_e, data) => {
              if (data.fatal) onErr('HLS 拉流失败，请检查视频接口地址')
            })
          } else {
            onErr('当前浏览器不支持 HLS')
          }
          return
        }

        if (type === 'flv' || url.endsWith('.flv')) {
          if (flvjs.isSupported()) {
            flvPlayer = flvjs.createPlayer({ type: 'flv', url, isLive: true })
            flvPlayer.attachMediaElement(el)
            flvPlayer.load()
            flvPlayer.play()
            onReady()
          } else {
            onErr('当前浏览器不支持 FLV')
          }
          return
        }

        el.src = url
        el.onloadeddata = onReady
        el.onerror = () => onErr('视频加载失败')
        await el.play().catch(() => undefined)
      } catch {
        onErr('视频接口接入异常')
      }
    }

    void attach()

    return () => {
      cancelled = true
      if (hls) {
        hls.destroy()
        hls = null
      }
      if (flvPlayer) {
        flvPlayer.destroy()
        flvPlayer = null
      }
      el.removeAttribute('src')
      el.load()
    }
  }, [camera])

  return (
    <div className="monitor__player">
      <video ref={videoRef} muted playsInline autoPlay controls={false} />
      {(loading || error) && (
        <div className="monitor__overlay">{error ?? '正在接入视频流…'}</div>
      )}
    </div>
  )
}
