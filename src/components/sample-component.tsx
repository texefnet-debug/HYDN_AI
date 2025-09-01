import React from 'react'

export function SampleComponent({ className }: { className?: string }){
  return (
    <div className={['rounded-md border border-white/10 p-4', className].filter(Boolean).join(' ')}>SampleComponent</div>
  )
}

export default SampleComponent
