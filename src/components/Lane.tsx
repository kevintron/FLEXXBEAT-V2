import type { Step } from '../patterns'
export type Ev = Step & { t: number; dur: number }
const TOP = 16, HIT = 270
const width = (y: number) => 150 + 240 * (y - TOP) / (HIT - TOP)
const x = (lane: number, y: number) => 200 + (lane - 1.5) * width(y) / 3
export const laneOf = (l: string) => l === 'IZQUIERDA' ? 0 : l === 'DERECHA' ? 2 : 1

export default function Lane({ events, now, ahead }: { events: Ev[]; now: number; ahead: number }) {
  const hit = events.find(e => now >= e.t && now - e.t < 0.2)
  return (
    <svg viewBox="0 0 400 300" className="w-full shrink-0" aria-hidden="true">
      {[0, 1, 2, 3].map(i => <line key={i} x1={x(i, TOP)} y1={TOP} x2={x(i, 300)} y2={300} stroke="#ffffff70" />)}
      {[0, 1, 2].map(i => {
        const on = hit && laneOf(hit.label) === i
        return <polygon key={i} points={`${x(i,250)+5},250 ${x(i+1,250)-5},250 ${x(i+1,290)-5},290 ${x(i,290)+5},290`}
          fill={on ? '#fff' : '#ffffff14'} stroke="#fff" strokeWidth={on ? 5 : 2} />
      })}
      {events.filter(e => e.t > now && e.t - now < ahead).reverse().map(e => {
        const p = 1 - (e.t - now) / ahead, f = p / (2 - p)
        const y = TOP + (HIT - TOP) * f, lane = laneOf(e.label), w = width(y) / 3
        return (
          <g key={e.t}>
            <rect x={x(lane, y) + w * .06} y={y} width={w * .88} height={5 + 9 * f} fill="#fff" />
            <text x={x(lane, y) + w / 2} y={y - 4} textAnchor="middle" fill="#fff" fontWeight="800" fontSize={9 + 12 * f}>{e.label}</text>
          </g>
        )
      })}
    </svg>
  )
}
