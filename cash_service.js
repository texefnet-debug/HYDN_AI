export async function referral(payload = {}) {
  return {
    service: "Cash",
    action: "referral",
    payload,
    message: "Referral link activated",
    reward: 100,
    timestamp: Date.now()
  };
}

export async function payout(payload = {}) {
  return {
    service: "Cash",
    action: "payout",
    payload,
    message: "Payout initiated",
    status: "processing",
    timestamp: Date.now()
  };
}
