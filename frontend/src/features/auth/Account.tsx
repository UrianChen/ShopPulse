import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ErrorNotice } from '../../components/ErrorNotice';
import { api } from '../../lib/api';
import { t, useLanguage } from '../../lib/i18n';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import forms from '../../components/forms.module.css';
import css from './auth.module.css';
import { useMe } from './useMe';

/** The signed-in user's own account: who they are and a password change. */
export function Account() {
  useLanguage();
  const me = useMe().data;
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const change = useMutation({
    mutationFn: () =>
      api('/auth/password', {
        method: 'POST',
        body: JSON.stringify({ current_password: current, new_password: next }),
      }),
    onSuccess: () => {
      setCurrent('');
      setNext('');
      setRepeat('');
    },
  });
  const mismatch = repeat !== '' && repeat !== next;
  return (
    <div className={css.page}>
      <section className={cx(ui.pageHeading, 'page-heading')}>
        <div>
          <h1>{t('我的账号')}</h1>
          <p>
            {me?.username} · {me?.role === 'admin' ? t('管理员') : t('普通用户')}
          </p>
        </div>
      </section>
      <section className={cx(ui.panel, css.narrow)}>
        <h2>{t('修改密码')}</h2>
        <p className={cx(ui.formHint, forms.formHint)}>{t('修改后，其他浏览器上的登录会失效。')}</p>
        <form
          onSubmit={e => {
            e.preventDefault();
            if (!mismatch) change.mutate();
          }}
        >
          <label className={cx(ui.field, forms.field)}>
            {t('当前密码')}
            <input
              required
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={e => setCurrent(e.target.value)}
            />
          </label>
          <label className={cx(ui.field, forms.field)}>
            {t('新密码（8–128 个字符）')}
            <input
              required
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              value={next}
              onChange={e => setNext(e.target.value)}
            />
          </label>
          <label className={cx(ui.field, forms.field)}>
            {t('再次输入新密码')}
            <input
              required
              type="password"
              autoComplete="new-password"
              value={repeat}
              onChange={e => setRepeat(e.target.value)}
              aria-invalid={mismatch}
            />
          </label>
          {mismatch && <p className={ui.errorNotice}>{t('两次输入的新密码不一致。')}</p>}
          <ErrorNotice error={change.error} />
          {change.isSuccess && <p role="status">{t('密码已修改。')}</p>}
          <button className={ui.primary} disabled={change.isPending || mismatch}>
            {t('修改密码')}
          </button>
        </form>
      </section>
    </div>
  );
}
