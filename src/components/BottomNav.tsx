interface BottomNavProps {
  active: string
  onChange: (key: string) => void
}

const items = [
  { key: 'city', label: '市级储备' },
  { key: 'dayun', label: '大运库点' },
  { key: 'fav', label: '我的常用' },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`bottom-nav__btn${active === item.key ? ' bottom-nav__btn--active' : ''}`}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}
