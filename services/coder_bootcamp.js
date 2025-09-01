// Minimal coder bootcamp service — ESM style
export async function enroll(name) {
  return { status: 'ok', name, enrolledAt: Date.now(), message: 'Welcome to the HYDN bootcamp' };
}

export async function runModule(moduleId, payload) {
  // stubbed examples
  return { status: 'ok', moduleId, payload, ranAt: Date.now() };
}
