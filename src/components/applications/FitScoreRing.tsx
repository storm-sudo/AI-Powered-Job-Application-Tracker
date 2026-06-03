'use client'

import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { getFitScoreColor, getFitScoreLabel } from '@/types'

interface FitScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
  showLabel?: boolean
  animate?: boolean
}

export function FitScoreRing({
  score,
  size = 80,
  strokeWidth = 7,
  showLabel = true,
  animate: shouldAnimate = true,
}: FitScoreRingProps) {
  const pathRef = useRef<SVGCircleElement>(null)
  const textRef = useRef<SVGTextElement>(null)

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const targetOffset = circumference - (score / 100) * circumference
  const color = getFitScoreColor(score)
  const label = getFitScoreLabel(score)

  useEffect(() => {
    if (!pathRef.current) return

    if (shouldAnimate) {
      // Start at empty (full offset) and animate to target
      pathRef.current.style.strokeDashoffset = String(circumference)

      animate(pathRef.current, {
        strokeDashoffset: targetOffset,
        duration: 1200,
        ease: 'outExpo',
      })
    } else {
      pathRef.current.style.strokeDashoffset = String(targetOffset)
    }
  }, [score, shouldAnimate, circumference, targetOffset])

  const cx = size / 2
  const cy = size / 2

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={radius}
          fill="none"
          stroke="rgba(240,246,252,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          ref={pathRef}
          cx={cx} cy={cy} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{ transition: 'none', filter: `drop-shadow(0 0 6px ${color}40)` }}
        />
        {/* Score text (counter-rotated) */}
        <text
          ref={textRef}
          x={cx} y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px`, fill: '#E6EDF3', fontSize: size * 0.22, fontWeight: 800, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {score}
        </text>
      </svg>
      {showLabel && (
        <span style={{ fontSize: 11, fontWeight: 600, color, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </span>
      )}
    </div>
  )
}
