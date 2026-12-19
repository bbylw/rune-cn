/**
 * Sample a damped spring from 0 to 1 and return it as an SVG path.
 * The parameters mirror Rune's `Spring::new(duration, bounce)`:
 * higher bounce means lower damping, so the curve overshoots further.
 */
export function springPath(
  duration: number,
  bounce: number,
  width: number,
  height: number,
  settle = 1.9,
): string {
  const omega = (2 * Math.PI) / duration
  const zeta = 1 - bounce
  const total = duration * settle
  const steps = 96
  const startY = height * 0.78
  const spanY = height * 0.54

  const sample = (t: number) => {
    if (zeta < 0.999) {
      const omegaD = omega * Math.sqrt(1 - zeta * zeta)
      const envelope = Math.exp(-zeta * omega * t)
      return (
        1 - envelope * (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t))
      )
    }
    return 1 - Math.exp(-omega * t) * (1 + omega * t)
  }

  const points: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * total
    const x = (i / steps) * width
    const y = startY - sample(t) * spanY
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return points.join(' ')
}
