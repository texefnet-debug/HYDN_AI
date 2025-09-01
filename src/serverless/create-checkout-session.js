// HYDN_TAGS: ["create","checkout","session","hydn"]
// Example Node handler for /api/create-checkout-session
// This is a template. Do NOT commit your Stripe secret key to source control.
// Deploy this as a serverless function (Vercel, Netlify) or a small Node endpoint.

const stripeSecret = process.env.STRIPE_SECRET_KEY; // set in deployment env
if (!stripeSecret) {
  console.warn('STRIPE_SECRET_KEY is not set in environment for create-checkout-session example.');
}

const stripe = require('stripe')(stripeSecret);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { planId } = req.body;
    // Map planId -> price ID in your Stripe account
    const priceMap = {
      pro: process.env.STRIPE_PRICE_PRO || 'price_XXXXXXXX',
      starter: process.env.STRIPE_PRICE_STARTER || 'price_YYYYYYYY'
    };
    const priceId = priceMap[planId];
    if (!priceId) return res.status(400).json({ error: 'Unknown plan' });

    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: process.env.SUCCESS_URL || 'http://localhost:3000/?checkout=success',
      cancel_url: process.env.CANCEL_URL || 'http://localhost:3000/?checkout=cancel'
    });

    return res.json({ sessionUrl: session.url });
  } catch (err) {
    console.error('Stripe error', err);
    return res.status(500).json({ error: err.message });
  }
};
