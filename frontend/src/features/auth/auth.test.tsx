/** @vitest-environment jsdom */
import { fireEvent, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { App } from '../../App';
import { renderPage } from '../../test/render';
import { serveApi, server } from '../../test/server';

const signedOut = () =>
  HttpResponse.json(
    { error: { code: 'AUTH_REQUIRED', message: '请先登录。' }, meta: { request_id: 't' } },
    { status: 401 },
  );

describe('accounts', () => {
  it('shows the sign-in page without a session and the app after signing in', async () => {
    server.use(
      http.get('/api/v1/auth/me', signedOut),
      http.post('/api/v1/auth/login', () =>
        HttpResponse.json({
          data: { id: 'u1', username: 'alice', role: 'user' },
          meta: { request_id: 't' },
        }),
      ),
    );
    renderPage(<App />);
    fireEvent.change(await screen.findByLabelText('用户名'), { target: { value: 'alice' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'alice-password' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));
    const nav = await screen.findByRole('navigation', { name: '主导航' });
    expect(within(nav).getByText('智能周报')).toBeInTheDocument();
    // Ordinary users see no model settings, operations or user management.
    expect(within(nav).queryByText('模型设置')).not.toBeInTheDocument();
    expect(within(nav).queryByText('运行管理')).not.toBeInTheDocument();
    expect(within(nav).queryByText('用户管理')).not.toBeInTheDocument();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('gives administrators the admin pages', async () => {
    const nav = await (async () => {
      renderPage(<App />);
      return screen.findByRole('navigation', { name: '主导航' });
    })();
    for (const page of ['模型设置', '运行管理', '用户管理'])
      expect(within(nav).getByText(page)).toBeInTheDocument();
  });

  it('blocks admin pages for ordinary users', async () => {
    serveApi({ '/auth/me': { id: 'u1', username: 'alice', role: 'user' } });
    renderPage(<App />, { route: '/operations' });
    expect(await screen.findByText('只有管理员可以访问此页面')).toBeInTheDocument();
  });

  it('returns to sign-in when the session expires', async () => {
    serveApi({ '/auth/me': { id: 'u1', username: 'alice', role: 'user' } });
    server.use(http.get('/api/v1/workspace', signedOut));
    renderPage(<App />);
    expect(await screen.findByRole('button', { name: '登录' })).toBeInTheDocument();
  });
});
