import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase.ts';
import { QueuePage } from './pages/QueuePage.tsx';
import { ClaimsPage } from './pages/ClaimsPage.tsx';
import { ReportsPage } from './pages/ReportsPage.tsx';
import { ImportPage } from './pages/ImportPage.tsx';
import { LabelsPage } from './pages/LabelsPage.tsx';

const TABS = [
  { key: 'queue', label: 'Hàng chờ duyệt', Page: QueuePage },
  { key: 'claims', label: 'Nhận quán', Page: ClaimsPage },
  { key: 'reports', label: 'Báo cáo', Page: ReportsPage },
  { key: 'import', label: 'Nhập quán', Page: ImportPage },
  { key: 'labels', label: 'Label', Page: LabelsPage },
] as const;
type TabKey = (typeof TABS)[number]['key'];

function currentTab(): TabKey {
  const key = window.location.hash.replace('#', '');
  return (TABS.find((t) => t.key === key)?.key ?? 'queue') as TabKey;
}

export function App() {
  if (!supabase) return <SetupNotice />;
  return <Authed />;
}

function Authed() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<TabKey>(currentTab());

  useEffect(() => {
    supabase!.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase!.auth.onAuthStateChange((_e, s) => setSession(s));
    const onHash = () => setTab(currentTab());
    window.addEventListener('hashchange', onHash);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useEffect(() => {
    if (!session) return setIsAdmin(null);
    supabase!
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()
      .then(({ data }) => setIsAdmin(data?.role === 'admin'));
  }, [session]);

  if (session === undefined) return <p className="center muted">Đang tải…</p>;
  if (!session) return <Login />;
  if (isAdmin === null) return <p className="center muted">Đang kiểm tra quyền…</p>;
  if (!isAdmin) {
    return (
      <div className="center card">
        <h1>Không có quyền</h1>
        <p>Tài khoản {session.user.email} chưa phải admin. Đặt profiles.role = 'admin' trong Supabase rồi đăng nhập lại.</p>
        <button onClick={() => supabase!.auth.signOut()}>Đăng xuất</button>
      </div>
    );
  }

  const Page = TABS.find((t) => t.key === tab)!.Page;
  return (
    <div className="layout">
      <nav className="nav">
        <div className="brand">Vivu CMS</div>
        {TABS.map((t) => (
          <a key={t.key} href={`#${t.key}`} className={t.key === tab ? 'active' : ''}>
            {t.label}
          </a>
        ))}
        <div className="nav-foot">
          <span className="muted small">{session.user.email}</span>
          <button className="link" onClick={() => supabase!.auth.signOut()}>
            Đăng xuất
          </button>
        </div>
      </nav>
      <main className="main">
        <Page />
      </main>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await supabase!.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
    });
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <form className="center card" onSubmit={submit}>
      <h1>Vivu CMS</h1>
      {sent ? (
        <p>Đã gửi link đăng nhập tới {email}. Mở email trên máy này để vào.</p>
      ) : (
        <>
          <label>
            Email admin
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button type="submit">Gửi link đăng nhập</button>
          {error && <p className="error">{error}</p>}
        </>
      )}
    </form>
  );
}

function SetupNotice() {
  return (
    <div className="center card">
      <h1>Vivu CMS</h1>
      <p>Chưa nối Supabase. Tạo file apps/cms/.env từ .env.example, điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY, rồi chạy lại.</p>
    </div>
  );
}
