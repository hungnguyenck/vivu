import { supabase } from '../supabase.ts';
import { Section, Status, formatTime, must, useLoad } from '../ui.tsx';

interface Claim {
  id: string;
  method: 'business_license' | 'onsite_code' | 'fanpage_code';
  evidence_path: string | null;
  onsite_code: string | null;
  created_at: string;
  place: { name: string; address: string | null; city: string; kind: string } | null;
  user: { username: string; display_name: string } | null;
}

const METHOD_LABEL: Record<Claim['method'], string> = {
  business_license: 'Giấy phép kinh doanh',
  onsite_code: 'Mã tại quán',
  fanpage_code: 'Mã qua fanpage',
};

export function ClaimsPage() {
  const { data, error, loading, reload } = useLoad(async () =>
    must(
      await supabase!
        .from('place_claims')
        .select('id, method, evidence_path, onsite_code, created_at, place:places(name, address, city, kind), user:profiles!place_claims_user_id_fkey(username, display_name)')
        .eq('status', 'pending')
        .order('created_at'),
    ) as unknown as Claim[],
  );

  async function openEvidence(path: string) {
    const { data, error } = await supabase!.storage.from('claim-docs').createSignedUrl(path, 60);
    if (error) return alert(error.message);
    window.open(data.signedUrl, '_blank', 'noopener');
  }

  async function decide(claim: Claim, approve: boolean) {
    const note = approve ? null : prompt('Lý do từ chối (gửi cho người nộp):');
    if (!approve && note === null) return;
    const { error } = await supabase!
      .from('place_claims')
      .update({ status: approve ? 'approved' : 'rejected', note })
      .eq('id', claim.id);
    if (error) return alert(error.message);
    // Giấy tờ chỉ giữ tới lúc duyệt xong.
    if (claim.evidence_path) await supabase!.storage.from('claim-docs').remove([claim.evidence_path]);
    void reload();
  }

  return (
    <Section title="Yêu cầu nhận quán" actions={<button onClick={reload}>Tải lại</button>}>
      <p className="muted small">Duyệt thì quán có tích xanh, người nộp thành chủ quán, và ảnh giấy tờ bị xoá.</p>
      <Status loading={loading} error={error} empty={data?.length === 0} />
      {data && data.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Quán</th>
              <th>Người nộp</th>
              <th>Cách xác minh</th>
              <th>Gửi lúc</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.place?.name}</strong>
                  <div className="muted small">{[c.place?.address, c.place?.city].filter(Boolean).join(', ')}</div>
                </td>
                <td>{c.user?.display_name || c.user?.username}</td>
                <td>
                  {METHOD_LABEL[c.method]}
                  {c.onsite_code && <div className="muted small">Mã: {c.onsite_code}</div>}
                  {c.evidence_path && (
                    <button className="link" onClick={() => openEvidence(c.evidence_path!)}>
                      Xem giấy tờ
                    </button>
                  )}
                </td>
                <td className="muted">{formatTime(c.created_at)}</td>
                <td className="row right">
                  <button onClick={() => decide(c, true)}>Duyệt, gắn tích xanh</button>
                  <button className="danger" onClick={() => decide(c, false)}>
                    Từ chối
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
