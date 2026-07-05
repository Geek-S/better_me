import { useState, useEffect, useCallback } from 'react'

interface Piece {
  id: number
  emoji: string
  x: number
  delay: number
  duration: number
  size: number
}

const EMOJIS = ['🎉', '✨', '⭐', '💖', '🌟', '🎊', '💫', '🦋']

export function useConfetti() {
  const [pieces, setPieces] = useState<Piece[]>([])

  const fire = useCallback(() => {
    const batch: Piece[] = Array.from({ length: 14 }, (_, i) => ({
      id: Date.now() + i,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      x: 5 + Math.random() * 90,
      delay: Math.random() * 0.4,
      duration: 0.8 + Math.random() * 0.6,
      size: 14 + Math.random() * 18,
    }))
    setPieces(batch)
  }, [])

  useEffect(() => {
    if (pieces.length === 0) return
    const timer = setTimeout(() => setPieces([]), 2000)
    return () => clearTimeout(timer)
  }, [pieces])

  const ConfettiLayer = pieces.length > 0 && (
    <div className="fixed inset-0 pointer-events-none z-[999]" aria-hidden>
      {pieces.map(p => (
        <span
          key={p.id}
          className="absolute animate-confetti-fall"
          style={{
            left: `${p.x}%`,
            top: '-30px',
            fontSize: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  )

  return { fire, ConfettiLayer }
}
