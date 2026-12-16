declare module '@hookform/resolvers/zod' {
  import type { Resolver } from 'react-hook-form'
  export function zodResolver(schema: unknown): Resolver<any, any, any>
}

declare module 'msw' {
  export const http: any
  export const HttpResponse: any
  export const delay: any
}

declare module 'msw/node' {
  export function setupServer(...handlers: any[]): any
}

declare module 'vitest' {
  export const describe: any
  export const it: any
  export const test: any
  export const expect: any
  export const beforeAll: any
  export const afterAll: any
  export const afterEach: any
  export const vi: any
}
