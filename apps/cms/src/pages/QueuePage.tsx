import { supabase } from '../supabase.ts';
import { Section, Status, formatTime, must, useLoad } from '../ui.tsx';

interface QueueItem {
  item_type: 'place' | 'photo' | 'claim' | 'report';
  item_id: string;
  title: string;
  submitted_by: string | null;
  created_at: string;
}

const TYPE_LABEL: Record<QueueItem['item_type'], string> = {
  place: 'Quán mới',
  photo: 'Ảnh quán',
  claim: 'Nhận quán',
  report: 'Báo cáo',
};

export function QueuePage() {
  const { data, error, loading, reload } = useLoad(async () =>
    must(await supabase!.from('moderation_queue').select('*').order('created_at').limit(200)) as QueueItem[],
  );

  async function decide(item: QueueItem, approve: boolean) {
    const table = item.item_type === 'place' ? 'places' : 'photos';
    const status = item.item_type === 'place' ? (approve ? 'published' : 'rejected') : approve ? 'approved' : 'rejected';
    const patch: Record<string, unknown> = { status };
    if (item.item_type === 'place' && approve) patch.last_verified_at = new Date().toISOString();
    const res = await supabase!.from(table).update(patch).eq('id', item.item_id);
    if (res.error) alert(res.error.message);
    void reload();
  }

  return (
    <Section title="Hàng chờ duyệt" actions={<button onClick={reload}>Tải lại</button>}>
      <Status loading={loading} error={error} empty={data?.length === 0} />
      {data && data.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Loại</th>
              <th>Nội dung</th>
              <th>Gửi lúc</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.item_type + item.item_id}>
                <td>
                  <span className={`tag tag-${item.item_type}`}>{TYPE_LABEL[item.item_type]}</span>
                </td>
                <td>
                  {item.item_type === 'photo' ? <PhotoPreview path={item.title} /> : item.title}
                </td>
                <td className="muted">{formatTime(item.created_at)}</td>
                <td className="row right">
                  {item.item_type === 'place' || item.item_type === 'photo' ? (
                    <>
                      <button onClick={() => decide(item, true)}>Duyệt</button>
                      <button className="danger" onClick={() => decide(item, false)}>
                        Từ chối
                      </button>
                    </>
                  ) : (
                    <a href={item.item_type === 'claim' ? '#claims' : '#reports'}>Mở</a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Section>
  );
}

function PhotoPreview({ path }: { path: string }) {
  const url = supabase!.storage.from('place-photos').getPublicUrl(path).data.publicUrl;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img className="thumb" src={url} alt="" />
    </a>
  );
}
