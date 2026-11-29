import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import { ErrorNotice } from '../../components/ErrorNotice';
import { LanguageSwitch } from '../../components/LanguageSwitch';
import { api } from '../../lib/api';
import { t, useLanguage } from '../../lib/i18n';
import type { CurrentUser } from '../../lib/types';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import forms from '../../components/forms.module.css';
import shell from '../../App.module.css';
import css from './auth.module.css';
import { switchUser } from './useMe';

export function Login() {
  useLanguage();
  const client = useQueryClient();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({
    mutationFn: () =>
      api<CurrentUser>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    onSuccess: user => switchUser(client, user),
  });
  return (
    <div className={css.loginPage}>
      <div className={css.loginTop}>
        <LanguageSwitch />
      </div>
      <main className={css.loginCard}>
        <span className={shell.brand} aria-label="ShopPulse">
          <span className={shell.brandIcon}>
            <Activity size={23} />
          </span>
          ShopPulse<span className={shell.brandDot}>.</span>
        </span>
        <h1>{t('登录')}</h1>
        <form
          onSubmit={e => {
            e.preventDefault();
            login.mutate();
          }}
        >
          <label className={cx(ui.field, forms.field)}>
            {t('用户名')}
            <input
              required
              autoComplete="username"
              maxLength={64}
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </label>
          <label className={cx(ui.field, forms.field)}>
            {t('密码')}
            <input
              required
              type="password"
              autoComplete="current-password"
              maxLength={128}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>
          <ErrorNotice error={login.error} />
          <button type="submit" className={ui.primary} disabled={login.isPending}>
            {login.isPending ? t('登录中…') : t('登录')}
          </button>
        </form>
        <p className={cx(ui.formHint, forms.formHint)}>
          {t('账号由管理员创建；忘记密码请联系管理员重置。')}
        </p>
      </main>
    </div>
  );
}
