declare module '*services/*' {
  const mod: unknown;
  export = mod;
}

declare module '*tools/*' {
  const mod: unknown;
  export = mod;
}

declare module '../../services/*' {
  export const bootup: unknown;
  export const GPTv2k6: unknown;
  export const record: unknown;
  export const getLogs: unknown;
  export const hooks: unknown;
  const mod: unknown;
  export default mod;
}

declare module '../../tools/*' {
  const mod: unknown;
  export = mod;
}
