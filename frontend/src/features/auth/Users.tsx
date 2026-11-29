import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ErrorNotice } from '../../components/ErrorNotice';
import { api } from '../../lib/api';
import { locale, t, useLanguage } from '../../lib/i18n';
import { keys } from '../../lib/queries';
import type { UserAccount } from '../../lib/types';
import { cx } from '../../lib/cx';
import ui from '../../components/ui.module.css';
import forms from '../../components/forms.module.css';
import css from './auth.module.css';
import { useMe } from './useMe';
import '../../styles/tables.css';

type Role = UserAccount['role'];
type Change = { id: string; role?: Role; active?: boolean; password?: string };

function roleName(role: Role) {
  return role === 'admin' ? t('管理员') : t('普通用户');
}

/** Administrators create accounts, change roles, disable users and reset passwords. */
export function Users() {
  useLanguage();
  const client = useQueryClient();
  const me = useMe().data;
  const users = useQuery({ queryKey: keys.users, queryFn: () => api<UserAccount[]>('/users') });
  const [form, setForm] = useState({ username: '', password: '', role: 'user' as Role });
  const [resetting, setResetting] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const refresh = () => void client.invalidateQueries({ queryKey: keys.users });
  const create = useMutation({
    mutationFn: () => api<UserAccount>('/users', { method: 'POST', body: JSON.stringify(form) }),
    onSuccess: () => {
      setForm({ username: '', password: '', role: 'user' });
      refresh();
    },
  });
  const update = useMutation({
    mutationFn: ({ id, ...change }: Change) =>
      api<UserAccount>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(change) }),
    onSuccess: () => {
      setResetting(null);
      setNewPassword('');
      refresh();
    },
  });
  return (
    <div className={css.page}>
      <section className={cx(ui.pageHeading, 'page-heading')}>
        <div>
          <h1>{t('用户管理')}</h1>
          <p>{t('管理员负责账号、模型配置和运行管理；普通用户导入数据、查看看板、生成周报。')}</p>
        </div>
      </section>
      <section className={ui.panel}>
        <h2>{t('新建用户')}</h2>
        <form
          onSubmit={e => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <div className={cx(ui.formGrid, forms.formGrid)}>
            <label className={cx(ui.field, forms.field)}>
              {t('用户名')}
              <input
                required
                maxLength={32}
                autoComplete="off"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
              />
            </label>
            <label className={cx(ui.field, forms.field)}>
              {t('初始密码（8–128 个字符）')}
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </label>
            <label className={cx(ui.field, forms.field)}>
              {t('角色')}
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value as Role })}
              >
                <option value="user">{t('普通用户')}</option>
                <option value="admin">{t('管理员')}</option>
              </select>
            </label>
          </div>
          <ErrorNotice error={create.error} />
          <button className={ui.primary} disabled={create.isPending}>
            {t('创建用户')}
          </button>
        </form>
      </section>
      <section className={ui.panel}>
        <h2>{t('全部用户')}</h2>
        <ErrorNotice error={users.error ?? update.error} />
        <div
          className={cx(ui.tableScroll, forms.tableScroll)}
          role="region"
          aria-label={t('全部用户')}
          tabIndex={0}
        >
          <table className={css.usersTable}>
            <thead>
              <tr>
                <th>{t('用户名')}</th>
                <th>{t('角色')}</th>
                <th>{t('状态')}</th>
                <th>{t('创建时间')}</th>
                <th>{t('操作')}</th>
              </tr>
            </thead>
            <tbody>
              {users.data?.map(user => {
                const self = user.id === me?.id;
                return (
                  <tr key={user.id} className={user.active ? undefined : css.inactive}>
                    <td>
                      {user.username}
                      {self && <> · {t('我')}</>}
                    </td>
                    <td>
                      <span className={css.roleBadge}>{roleName(user.role)}</span>
                    </td>
                    <td>{user.active ? t('启用') : t('已停用')}</td>
                    <td>{new Date(user.created_at).toLocaleDateString(locale())}</td>
                    <td>
                      {self ? (
                        <span className={cx(ui.formHint, forms.formHint)}>
                          {t('在“我的账号”修改密码')}
                        </span>
                      ) : resetting === user.id ? (
                        <form
                          className={css.rowActions}
                          onSubmit={e => {
                            e.preventDefault();
                            update.mutate({ id: user.id, password: newPassword });
                          }}
                        >
                          <input
                            required
                            type="password"
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={128}
                            aria-label={t('新密码')}
                            placeholder={t('新密码')}
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                          />
                          <button className={ui.primary} disabled={update.isPending}>
                            {t('保存')}
                          </button>
                          <button
                            type="button"
                            className={cx(ui.textButton, forms.textButton)}
                            onClick={() => setResetting(null)}
                          >
                            {t('取消')}
                          </button>
                        </form>
                      ) : (
                        <div className={css.rowActions}>
                          <button
                            className={cx(ui.textButton, forms.textButton)}
                            disabled={update.isPending}
                            onClick={() =>
                              update.mutate({
                                id: user.id,
                                role: user.role === 'admin' ? 'user' : 'admin',
                              })
                            }
                          >
                            {user.role === 'admin' ? t('设为普通用户') : t('设为管理员')}
                          </button>
                          <button
                            className={cx(ui.textButton, forms.textButton)}
                            disabled={update.isPending}
                            onClick={() => update.mutate({ id: user.id, active: !user.active })}
                          >
                            {user.active ? t('停用') : t('重新启用')}
                          </button>
                          <button
                            className={cx(ui.textButton, forms.textButton)}
                            onClick={() => {
                              setNewPassword('');
                              setResetting(user.id);
                            }}
                          >
                            {t('重置密码')}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
