import React from 'react'

export function HeroBanner({ className }: { className?: string }){
  return (
    <div className={['rounded-md border border-white/10 p-4', className].filter(Boolean).join(' ')}>HeroBanner</div>
  )
}

export default HeroBanner
