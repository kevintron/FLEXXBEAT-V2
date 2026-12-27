import type { Ex } from '../patterns'
export default function Anatomy({ depth, side, ex }: { depth: number; side: number; ex: Ex }) {
  const dx = side * depth * 40, dy = depth * 42, glow = .35 + .65 * depth
  const pike = ex === 'pike', chest = pike ? .25 : glow
  return (
    <svg viewBox="0 0 400 230" className="min-h-0 w-full flex-1" role="img" aria-label="Figura en flexión con músculos activos">
      {[-1, 1].map(s => {
        const sx = 200 + dx + s * 65, sy = 85 + dy
        const ex2 = 200 + dx * .5 + s * (105 + 35 * depth), ey = 140 + dy * .4
        const hx = 200 + s * (side ? 155 : 115)
        return (
          <g key={s} fill="none" strokeLinecap="round">
            <path d={`M${sx} ${sy}L${ex2} ${ey}L${hx} 205`} stroke="#56657a" strokeWidth="24" />
            <path d={`M${sx} ${sy}L${ex2} ${ey}`} stroke="#ff3b30" strokeWidth="16" opacity={glow} />
            <ellipse cx={hx} cy="212" rx="20" ry="9" fill="#8493a8" />
          </g>
        )
      })}
      <g transform={`translate(${dx} ${dy})`}>
        <path d="M130 80Q200 45 270 80L245 135L225 185H175L155 135Z" fill="#39475c" />
        <path d="M175 132H225L218 182H182Z" fill="#ff3b30" opacity={ex === 'tempo' || ex === 'pike' ? .65 : .4} />
        <path d="M200 148H178M200 148H222M200 165H181M200 165H219M200 132V182" stroke="#0b2442" strokeWidth="2" />
        <path d="M197 90Q160 72 138 92Q150 135 197 126ZM203 90Q240 72 262 92Q250 135 203 126Z" fill="#ff3b30" opacity={chest} />
        {[140, 260].map(cx => <circle key={cx} cx={cx} cy="84" r="22" fill="#ff3b30" opacity={pike ? 1 : glow * .6} />)}
        <ellipse cx="200" cy="65" rx="27" ry="35" fill="#aab7c8" />
      </g>
    </svg>
  )
}
