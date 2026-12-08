import { supabase } from '../supabase.ts';
import { Section, Status, formatTime, must, useLoad } from '../ui.tsx';

interface Report {
  id: string;
  target_type: string;
  target_id: string;
  reason: string;
  details: string | null;
  created_at: string;
}

export function ReportsPage() {
  const { data, error, loading, reload } = useLoad(async () =>
    must(await supabase!.from('reports').select('*').eq('status', 'open').order('created_at')) as Report[],
  );

  async function close(report: Report, status: 'resolved' | 'dismissed') {
    const { data: auth } = await supabase!.auth.getUser();
    const { error } = await supabase!
      .from('reports')
      .update({ status, handled_by: auth.user?.id, handled_at: new Date().toISOString() })
      .eq('id', report.id);
    if (error) alert(error.message);
    void reload();
  }

  async function hideTarget(report: Report) {
    const map: Record<string, { table: string; patch: Record<string, unknown> }> = {
      review: { table: 'reviews', patch: { status: 'hidden' } },
      photo: { table: 'photos', patch: { status: 'rejected' } },
      place: { table: 'places', patch: { status: 'closed' } },
    };
    const action = map[report.target_type];
    if (!action) return alert('Loại này cần xử lý tay trong Supabase.');
    const { error } = await supabase!.from(action.table).update(action.patch).eq('id', report.target_id);
    if (error) return alert(error.message);
    await close(report, 'resolved');
  }

  return (
    <Section title="Báo cáo đang mở" actions={<button onClick={reload}>Tải lại</button>}>
      <Status loading={loading} error={error} empty={data?.length === 0} />
      {data && data.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Đối tượng</th>
              <th>Lý do</th>
              <th>Gửi lúc</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id}>
                <td>
                  <span className="tag">{r.target_type}</span>
                  <div className="muted small mono">{r.target_id}</div>
                </td>
                <td>
                  {r.reason}
                  {r.details && <div className="muted small">{r.details}</div>}
                </td>
                <td className="muted">{formatTime(r.created_at)}</td>
                <td className="row right">
                  {['review', 'photo', 'place'].includes(r.target_type) && (
                    <button className="danger" onClick={() => hideTarget(r)}>
                      {r.target_type === 'place' ? 'Đánh dấu đã đóng' : 'Ẩn nội dung'}
                    </button>
                  )}
                  <button onClick={() => close(r, 'resolved')}>Đã xử lý</button>
                  <button className="ghost" onClick={() => close(r, 'dismissed')}>
                    Bỏ qua
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Section>
  );
}
