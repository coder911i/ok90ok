import { createApp } from '../server.ts';

let cachedApp: Awaited<ReturnType<typeof createApp>>['app'] | null = null;
let initPromise: Promise<Awaited<ReturnType<typeof createApp>>['app']> | null = null;

async function getApp() {
  if (cachedApp) return cachedApp;
  if (!initPromise) {
    initPromise = createApp({ attachVite: false, syncHostinger: false })
      .then(({ app }) => {
        cachedApp = app;
        return app;
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}

export default async function handler(req: unknown, res: unknown) {
  const app = await getApp();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
