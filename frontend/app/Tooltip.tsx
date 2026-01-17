'use client'

import { createPortal } from 'react-dom'
import { useState, useRef, useEffect, ReactNode } from 'react'

const Tooltip = ({ children, text }: { children: ReactNode, text: string }) => {
  const [show, setShow] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [mounted, setMounted] = useState<boolean>(false)
  const triggerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (show && triggerRef.current && tooltipRef.current) 
    {
      const triggerRect = triggerRef.current.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()
      let top = triggerRect.bottom + 8
      let left = triggerRect.left + triggerRect.width / 2
      const rightOverflow = left + tooltipRect.width / 2 - window.innerWidth
      if (rightOverflow > 0)
        left -= rightOverflow + 10
      const leftOverflow = left - tooltipRect.width / 2
      if (leftOverflow < 0)
        left -= leftOverflow - 10
      if (top + tooltipRect.height > window.innerHeight)
        top = triggerRect.top - tooltipRect.height - 8
      setPosition({ top, left })
    }
  }, [show])

  if (!mounted) 
    return <>{children}</>

  return (
    <>
      <div ref={triggerRef} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>{children}</div>
      {show &&
        createPortal(
          <div ref={tooltipRef} className="fixed px-2 py-1 text-sm text-white bg-gray-800 rounded whitespace-nowrap pointer-events-none z-50 -translate-x-1/2"
            style={{ top: `${position.top}px`, left: `${position.left}px` }}>
            {text}
          </div>, 
          document.body
        )}
    </>
  )
}

export default Tooltip