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
    let nodes: { x: number; y: number; vx: number; vy: number; radius: number; pulsePhase: number }[] = []
    let animationFrameId: number
    const initNodes = () => {
      nodes = []
      const nodeCount = Math.floor((canvas.width * canvas.height) / 15000)
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 2 + 1,
          pulsePhase: Math.random() * Math.PI * 2
        })
      }
    }
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initNodes()
    }
    setCanvasSize()
    window.addEventListener('resize', setCanvasSize)
    const animate = () => {
      ctx.fillStyle = 'rgba(10, 14, 39, 0.15)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      nodes.forEach(node => {
        node.x += node.vx
        node.y += node.vy
        node.pulsePhase += 0.02
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1
        node.x = Math.max(0, Math.min(canvas.width, node.x))
        node.y = Math.max(0, Math.min(canvas.height, node.y))
      })
      nodes.forEach((node, i) => {
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j]
          const dx = other.x - node.x
          const dy = other.y - node.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.2
            const gradient = ctx.createLinearGradient(node.x, node.y, other.x, other.y)
            gradient.addColorStop(0, `rgba(139, 92, 246, ${opacity})`)
            gradient.addColorStop(0.5, `rgba(236, 72, 153, ${opacity})`)
            gradient.addColorStop(1, `rgba(139, 92, 246, ${opacity})`)
            
            ctx.strokeStyle = gradient
            ctx.lineWidth = 0.8
            ctx.beginPath()
            ctx.moveTo(node.x, node.y)
            ctx.lineTo(other.x, other.y)
            ctx.stroke()
          }
        }
      })
      nodes.forEach(node => {
        const pulse = Math.sin(node.pulsePhase) * 0.5 + 0.5
        const glowSize = node.radius + pulse * 3
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowSize)
        gradient.addColorStop(0, `rgba(236, 72, 153, ${0.5 + pulse * 0.15})`)
        gradient.addColorStop(0.4, `rgba(139, 92, 246, ${0.25 + pulse * 0.1})`)
        gradient.addColorStop(1, 'rgba(139, 92, 246, 0)')
        
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(node.x, node.y, glowSize, 0, Math.PI * 2)
        ctx.fill()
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
    <div className="relative w-full h-screen overflow-hidden bg-[#0a0e27]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"/>
      <div className="absolute inset-0 bg-linear-to-b from-black/40 via-black/20 to-black/40" />
    </div>
  )
}

export default Background