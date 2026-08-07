declare module 'flv.js' {
  export interface MediaDataSource {
    type: string
    url: string
    isLive?: boolean
  }

  export interface Player {
    attachMediaElement(mediaElement: HTMLMediaElement): void
    load(): void
    play(): Promise<void> | void
    pause(): void
    destroy(): void
  }

  interface FlvJs {
    isSupported(): boolean
    createPlayer(mediaDataSource: MediaDataSource): Player
  }

  const flvjs: FlvJs
  export default flvjs
}
