import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  Activity,
  CalendarClock,
  CircleHelp,
  Database,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Server,
  Settings2,
  ShieldOff,
  Users as UsersIcon,
} from 'lucide-react';
import { ErrorNotice } from './components/ErrorNotice';
import { LanguageSwitch } from './components/LanguageSwitch';
import { Login } from './features/auth/Login';
import { switchUser, useMe } from './features/auth/useMe';
import { WorkspaceHome } from './features/home/WorkspaceHome';
import { api, ApiError, setSignedOutHandler } from './lib/api';
import { t, useLanguage } from './lib/i18n';
import { keys } from './lib/queries';
import type { Workspace } from './lib/types';
import { version } from '../package.json';
import { cx } from './lib/cx';
import ui from './components/ui.module.css';
import css from './App.module.css';

// Pages load on first visit, so the first screen does not download every feature.
const DataCenter = lazy(() =>
  import('./features/imports/DataCenter').then(m => ({ default: m.DataCenter })),
);
const Dashboard = lazy(() =>
  import('./features/dashboard/Dashboard').then(m => ({ default: m.Dashboard })),
);
const ModelSettings = lazy(() =>
  import('./features/models/ModelSettings').then(m => ({ default: m.ModelSettings })),
);
const Operations = lazy(() =>
  import('./features/Operations').then(m => ({ default: m.Operations })),
);
const Automation = lazy(() =>
  import('./features/automation/Automation').then(m => ({ default: m.Automation })),
);
const ReportList = lazy(() =>
  import('./features/reports/Reports').then(m => ({ default: m.ReportList })),
);
const NewReport = lazy(() =>
  import('./features/reports/Reports').then(m => ({ default: m.NewReport })),
);
const ReportDetail = lazy(() =>
  import('./features/reports/Reports').then(m => ({ default: m.ReportDetail })),
);
const Account = lazy(() => import('./features/auth/Account').then(m => ({ default: m.Account })));
const Users = lazy(() => import('./features/auth/Users').then(m => ({ default: m.Users })));

/** Administrator-only pages; the server enforces the same rule. */
function AdminOnly({ admin, children }: { admin: boolean; children: ReactNode }) {
  if (admin) return children;
  return (
    <div className={cx(ui.panel, css.notFound)}>
      <ShieldOff size={32} />
      <h1>{t('只有管理员可以访问此页面')}</h1>
      <Link className={ui.primary} to="/">
        {t('返回工作台')}
      </Link>
    </div>
  );
}

function Shell() {
  useLanguage();
  const location = useLocation();
  const client = useQueryClient();
  const me = useMe().data;
  const admin = me?.role === 'admin';
  const logout = useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSettled: () => switchUser(client, null),
  });
  const workspace = useQuery({
    queryKey: keys.workspace,
    queryFn: () => api<Workspace>('/workspace'),
  });
  const links = [
    { to: '/', label: t('工作台'), icon: LayoutDashboard },
    { to: '/data', label: t('数据中心'), icon: Database },
    { to: '/dashboard', label: t('经营看板'), icon: Activity },
    { to: '/reports', label: t('智能周报'), icon: FileBarChart2 },
    { to: '/automation', label: t('自动化'), icon: CalendarClock },
    ...(admin
      ? [
          { to: '/settings/models', label: t('模型设置'), icon: Settings2 },
          { to: '/operations', label: t('运行管理'), icon: Server },
          { to: '/settings/users', label: t('用户管理'), icon: UsersIcon },
        ]
      : []),
  ];
  const current = location.pathname.startsWith('/account')
    ? { label: t('我的账号') }
    : (links.find(l => l.to !== '/' && location.pathname.startsWith(l.to)) ?? links[0]);
  return (
    <div className={css.appShell}>
      <a className={css.skipLink} href="#main-content">
        {t('跳到主要内容')}
      </a>
      <aside className={css.sidebar}>
        <Link className={css.brand} to="/" aria-label="ShopPulse">
          <span className={css.brandIcon}>
            <Activity size={23} />
          </span>
          ShopPulse<span className={css.brandDot}>.</span>
        </Link>
        <div className={css.workspaceSwitch}>
          <span className={css.workspaceAvatar}>S</span>
          {/* The seeded name follows the interface language; a store's own name stays as written. */}
          <strong>
            {!workspace.data?.name || workspace.data.name === '我的店铺'
              ? t('我的店铺')
              : workspace.data.name}
          </strong>
        </div>
        <nav aria-label={t('主导航')}>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? css.active : undefined)}
            >
              <Icon size={19} />
              <span>{t(label)}</span>
            </NavLink>
          ))}
        </nav>
        <div className={css.account}>
          <NavLink
            to="/account"
            className={({ isActive }) => cx(css.accountLink, isActive && css.active)}
            title={t('我的账号')}
          >
            <span className={css.accountName}>{me?.username}</span>
            <small>{admin ? t('管理员') : t('普通用户')}</small>
          </NavLink>
          <button
            type="button"
            className={css.logout}
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            aria-label={t('退出登录')}
            title={t('退出登录')}
          >
            <LogOut size={17} />
          </button>
        </div>
        <div className={css.sidebarBottom}>
          <span className={css.dot} />
          ShopPulse <span>{version}</span>
        </div>
      </aside>
      <div className={css.mainShell}>
        <header className={css.topbar}>
          <span className={css.breadcrumb}>{current.label}</span>
          <LanguageSwitch />
        </header>
        <main id="main-content" className={css.content} tabIndex={-1}>
          <ErrorNotice error={workspace.error} />
          <Suspense fallback={<p className={ui.emptyCopy}>{t('读取中…')}</p>}>
            <Routes>
              <Route path="/" element={<WorkspaceHome />} />
              <Route path="/data" element={<DataCenter />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/settings/models"
                element={
                  <AdminOnly admin={admin}>
                    <ModelSettings />
                  </AdminOnly>
                }
              />
              <Route
                path="/operations"
                element={
                  <AdminOnly admin={admin}>
                    <Operations />
                  </AdminOnly>
                }
              />
              <Route
                path="/settings/users"
                element={
                  <AdminOnly admin={admin}>
                    <Users />
                  </AdminOnly>
                }
              />
              <Route path="/account" element={<Account />} />
              <Route path="/automation" element={<Automation />} />
              <Route path="/reports" element={<ReportList />} />
              <Route path="/reports/new" element={<NewReport />} />
              <Route path="/reports/:reportId" element={<ReportDetail />} />
              <Route
                path="*"
                element={
                  <div className={cx(ui.panel, css.notFound)}>
                    <CircleHelp size={32} />
                    <h1>{t('页面不存在')}</h1>
                    <Link className={ui.primary} to="/">
                      {t('返回工作台')}
                    </Link>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
export function App() {
  useLanguage();
  const client = useQueryClient();
  const me = useMe();
  useEffect(() => {
    // Any request that finds the session gone drops the cache and returns to the sign-in page.
    setSignedOutHandler(() => switchUser(client, null));
    return () => setSignedOutHandler(undefined);
  }, [client]);
  if (me.isPending) return <p className={ui.emptyCopy}>{t('读取中…')}</p>;
  if (me.data) return <Shell />;
  if (me.error && !(me.error instanceof ApiError && me.error.status === 401))
    return <ErrorNotice error={me.error} />;
  return <Login />;
}
