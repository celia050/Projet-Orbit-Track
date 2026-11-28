export function observationScore(cloud: number, humidity: number, rain: number, wind: number, daylight: number): number {
  if (daylight || rain > 0) return 0
  return Math.round(Math.max(0, Math.min(100, 100 - cloud * 0.75 - humidity * 0.15 - Math.min(wind, 50) * 0.2)))
}
