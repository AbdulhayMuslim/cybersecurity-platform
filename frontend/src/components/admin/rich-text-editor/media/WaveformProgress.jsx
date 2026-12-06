function WaveformBars({ barCount, getBarHeight, variant }) {
  return Array.from({ length: barCount }, (_, index) => <span key={index} className={`w-0.5 justify-self-center rounded-full ${variant === 'active' ? 'bg-[#59636a] dark:bg-[#cbd5e1]' : 'bg-[#d3d9dc] dark:bg-gray-600'}`} style={{ height: `${getBarHeight(index)}px` }} />)
}

function WaveformProgress({ barCount, className, currentTime, duration, getBarHeight, onSeek }) {
  const progress = duration > 0 ? currentTime / duration : 0
  const progressPercentage = Math.max(0, Math.min(100, progress * 100))
  const seekFromPointer = (event) => {
    if (!duration) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const position = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
    onSeek(position * duration)
  }

  return <div className={`relative cursor-pointer touch-manipulation select-none ${className}`} onPointerUp={seekFromPointer}>
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true"><WaveformBars barCount={barCount} getBarHeight={getBarHeight} variant="inactive" /></div>
    <div className={`pointer-events-none absolute inset-0 ${className} transition-[clip-path] duration-75 ease-linear motion-reduce:transition-none`} style={{ clipPath: `inset(0 ${100 - progressPercentage}% 0 0)` }} aria-hidden="true"><WaveformBars barCount={barCount} getBarHeight={getBarHeight} variant="active" /></div>
  </div>
}

export default WaveformProgress
