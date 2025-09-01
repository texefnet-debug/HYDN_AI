export async function train(payload = {}) {
  return {
    service: "ML",
    action: "train",
    payload,
    message: "ML training started",
    timestamp: Date.now()
  };
}

export async function optimize(payload = {}) {
  return {
    service: "ML",
    action: "optimize",
    payload,
    message: "ML system optimizing",
    timestamp: Date.now()
  };
}

export async function generateGenerators({ template = 'sample_campaign.js', name = 'ml-generated' } = {}) {
  const server = process.env.GENERATOR_SERVER || 'http://localhost:9880';
  try {
    const res = await fetch(`${server}/generate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ template, name })
    });
    const json = await res.json();
    return { service: 'ML', action: 'generateGenerators', result: json };
  } catch (e) {
    return { service: 'ML', action: 'generateGenerators', error: e.message };
  }
}
