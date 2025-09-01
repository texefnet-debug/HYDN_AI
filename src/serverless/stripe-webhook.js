// HYDN_TAGS: ["stripe","webhook","hydn"]
// Example serverless Stripe webhook handler (CommonJS)
// Deploy as a serverless function (Vercel, Netlify, etc.) or behind a minimal Node server.
// Required env vars:
//  - STRIPE_SECRET_KEY (optional for other API calls)
//  - STRIPE_WEBHOOK_SECRET (required to verify incoming webhooks)
//  - SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (optional) to persist subscriptions

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

module.exports = async function handler(req, res) {
  // Ensure raw body is available: many serverless platforms provide raw body in req.body as a string
  const sig = req.headers['stripe-signature'];
  if (!webhookSecret || !sig) {
    console.warn('Missing STRIPE_WEBHOOK_SECRET or stripe-signature header; webhook will not verify.');
  }

  let event = null;
  try {
    const rawBody = req.rawBody || '';
    if (webhookSecret && sig) {
      const Stripe = require('stripe');
      const stripe = Stripe(stripeSecret || '');
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } else {
      // Fallback: attempt to parse JSON body
      event = req.body;
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event types you care about
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        // Example: store session info in Supabase (if configured)
        if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
          try {
            const { createClient } = await import('@supabase/supabase-js');
            const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
            // Minimal subscription record
            await supabase.from('subscriptions').insert([{ 
              stripe_session_id: session.id,
              customer_email: session.customer_details?.email || null,
              plan: session.metadata?.planId || null,
              created_at: new Date().toISOString()
            }]);
          } catch (dbErr) {
            console.error('Failed to persist subscription to Supabase:', dbErr);
          }
        } else {
          console.log('Checkout completed, session:', session.id, 'email:', session.customer_details?.email);
        }
        break;
      }
      case 'invoice.payment_succeeded':
        // handle recurring invoice success
        break;
      case 'invoice.payment_failed':
        // handle payment failures
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }
  } catch (err) {
    console.error('Error handling webhook event:', err);
    return res.status(500).send('Server error');
  }

  res.status(200).send('ok');
};
