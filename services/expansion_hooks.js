export const hooks = {
  register: [],
  addHook(fn) {
    this.register.push(fn)
  },
  async runHooks(context) {
    for (const fn of this.register) {
      try {
        await fn(context)
      } catch (e) {
        console.error('hook error', e)
      }
    }
  }
}
