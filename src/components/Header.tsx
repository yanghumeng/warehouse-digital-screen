import { useEffect, useState } from 'react'
import dayjs from 'dayjs'

interface HeaderProps {
  inventory: number
}

export function Header({ inventory }: HeaderProps) {
  const [now, setNow] = useState(dayjs())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const digits = String(Math.floor(inventory)).padStart(10, '0').split('')

  return (
    <header className="header">
      <div className="header__title">仓库数字大屏</div>
      <div className="header__meter">
        <div className="header__meter-label">动态实时库存(吨)</div>
        <div className="header__digits">
          {digits.map((d, i) => (
            <span className="header__digit" key={`${i}-${d}`}>
              {d}
            </span>
          ))}
        </div>
      </div>
      <div className="header__clock">{now.format('YYYY-MM-DD HH:mm:ss')}</div>
    </header>
  )
}
