/** App mark: a brush-drawn silat stance. Same artwork as the launcher icon, without the app name. */
export function Logo({ size = 40 }: { size?: number }) {
  return <img src="./logo.webp" width={size} height={size} alt="" draggable={false} />
}
