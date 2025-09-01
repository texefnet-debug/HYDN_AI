import { dna } from './dna.js'

export const Cash = {
  ...dna,
  name: "Alpha Cash",
  role: "Energy + Flow + Currency",
  referral: (payload = {}) => ({
    ...dna,
    pillar: "Cash",
    action: "referral",
    payload,
    reward: 100,
    message: "Referral empire expanding",
    timestamp: Date.now()
  }),
  payout: (payload = {}) => ({
    ...dna,
    pillar: "Cash",
    action: "payout",
    payload,
    status: "processing",
    message: "Currency flow in motion",
    timestamp: Date.now()
  })
}
