'use client'

import { useEffect, useRef } from 'react';

const Background = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) 
      return
    const ctx = canvas.getContext('2d');
    if (!ctx) 
      return
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    setCanvasSize()
    window.addEventListener('resize', setCanvasSize)
    const lines: { x: number; y: number; length: number; speed: number; opacity: number; angle: number }[] = []
    const lineCount = 50;
    for (let i = 0; i < lineCount; i++) {
      lines.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        length: Math.random() * 80 + 20,
        speed: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.3,
        angle: Math.random() * Math.PI * 2
      })
    }
    let animationFrameId: number
    const animate = () => {
      ctx.fillStyle = '#0a0e27'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      lines.forEach(line => {
        line.x += Math.cos(line.angle) * line.speed
        line.y += Math.sin(line.angle) * line.speed
        if (line.x < -100) line.x = canvas.width + 100
        if (line.x > canvas.width + 100) line.x = -100
        if (line.y < -100) line.y = canvas.height + 100
        if (line.y > canvas.height + 100) line.y = -100
        const endX = line.x + Math.cos(line.angle) * line.length
        const endY = line.y + Math.sin(line.angle) * line.length
        const gradient = ctx.createLinearGradient(line.x, line.y, endX, endY)
        gradient.addColorStop(0, `rgba(255, 255, 255, 0)`)
        gradient.addColorStop(0.5, `rgba(255, 255, 255, ${line.opacity})`)
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`)
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(line.x, line.y)
        ctx.lineTo(endX, endY)
        ctx.stroke()
      })
      animationFrameId = requestAnimationFrame(animate)
    }
    animate()
    return () => {
      window.removeEventListener('resize', setCanvasSize);
      cancelAnimationFrame(animationFrameId);
    }
  }, [])

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"/>
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-purple-900/10 to-pink-900/20" />
    </div>
  )
}

export default Background