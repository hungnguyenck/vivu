import { useCallback, useEffect, useState, type ReactNode } from 'react';

/** Tải dữ liệu một lần, có nút tải lại và báo lỗi. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await load());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, deps);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, loading, reload };
}

/** Ném lỗi Supabase thành Error để useLoad bắt được. */
export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export function Section(props: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <header className="section-head">
        <h2>{props.title}</h2>
        <div className="row">{props.actions}</div>
      </header>
      {props.children}
    </section>
  );
}

export function Status(props: { loading: boolean; error: string | null; empty?: boolean; emptyText?: string }) {
  if (props.loading) return <p className="muted">Đang tải…</p>;
  if (props.error) return <p className="error">Lỗi: {props.error}</p>;
  if (props.empty) return <p className="muted">{props.emptyText ?? 'Không có gì cần xử lý.'}</p>;
  return null;
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}
