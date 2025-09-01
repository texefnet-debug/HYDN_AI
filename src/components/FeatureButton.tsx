// HYDN_TAGS: ["component","featurebutton","hydn"]
import React from 'react'
import { Button } from './ui/button'
import { record } from '../../services/golden_logs'

interface FeatureButtonProps {
  label: string
  action: () => Promise<unknown>
}

const FeatureButton: React.FC<FeatureButtonProps> = ({ label, action }) => {
  return (
    <Button
      size="sm"
      className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl"
      onClick={async () => {
        try {
          const result = await action()
          record({ label, result })
          console.log(`${label} →`, result)
        } catch (e) {
          console.error(`${label} failed`, e)
        }
      }}
    >
      {label}
    </Button>
  )
}

export default FeatureButton
