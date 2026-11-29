import { request, type FullConfig } from '@playwright/test';

export const STATE = 'e2e/.auth/state.json';

/**
 * Signs in once with an administrator created on the instance under test
 * (`app.cli create-user`), so every test starts with that session.
 */
export default async function signIn(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL!;
  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;
  if (!username || !password) {
    throw new Error('Set E2E_USERNAME and E2E_PASSWORD to an administrator of the test instance.');
  }
  const context = await request.newContext({ baseURL });
  const response = await context.post('/api/v1/auth/login', {
    headers: { Origin: new URL(baseURL).origin },
    data: { username, password },
  });
  if (!response.ok()) throw new Error(`Sign-in failed with HTTP ${response.status()}`);
  await context.storageState({ path: STATE });
  await context.dispose();
}
