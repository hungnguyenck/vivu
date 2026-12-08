import { useMemo, useState } from 'react';
import { supabase } from '../supabase.ts';
import { parseTable, toImportRows } from '../csv.ts';
import { Section } from '../ui.tsx';

const SAMPLE = `name,kind,address,city,lat,lng,phone,website
Cà phê Đinh,cafe,13 Đinh Tiên Hoàng,Hà Nội,21.0330,105.8530,,`;

export function ImportPage() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { rows, errors } = useMemo(() => (text.trim() ? toImportRows(parseTable(text)) : { rows: [], errors: [] }), [text]);

  async function submit() {
    setBusy(true);
    setResult(null);
    const { data: auth } = await supabase!.auth.getUser();
    const payload = rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      kind: r.kind,
      address: r.address || null,
      city: r.city,
      // PostgREST nhận toạ độ dạng EWKT cho cột geography.
      location: `SRID=4326;POINT(${r.lng} ${r.lat})`,
      phone: r.phone,
      website: r.website,
      status: 'published',
      source: 'import',
      created_by: auth.user?.id,
      last_verified_at: new Date().toISOString(),
    }));
    // Trùng slug (cùng tên, cùng thành phố) thì bỏ qua, không ghi đè quán có sẵn.
    const { data, error } = await supabase!
      .from('places')
      .upsert(payload, { onConflict: 'slug', ignoreDuplicates: true })
      .select('id');
    setBusy(false);
    if (error) return setResult(`Lỗi: ${error.message}`);
    const created = data?.length ?? 0;
    setResult(`Đã tạo ${created} quán. ${rows.length - created} dòng trùng quán có sẵn nên bỏ qua.`);
    if (created) setText('');
  }

  return (
    <Section title="Nhập quán từ Google Sheet">
      <p className="muted small">
        Copy cả bảng trong Google Sheet (gồm dòng tiêu đề) rồi dán vào đây, hoặc dán CSV. Cột bắt buộc: name, kind, city, lat, lng.
        Cột thêm: address, phone, website. kind là một trong cafe, restaurant, eatery, bar, dessert, spot, attraction. Quán nhập
        được đăng ngay và ghi vào nhật ký. Chỉ nhập thông tin quán tự thu thập, không chép ảnh hay review từ nền tảng khác.
      </p>
      <textarea rows={10} placeholder={SAMPLE} value={text} onChange={(e) => setText(e.target.value)} />
      {errors.length > 0 && (
        <ul className="error">
          {errors.map((e) => (
            <li key={e.line}>
              Dòng {e.line}: {e.message}
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Dòng</th>
                <th>Tên</th>
                <th>Loại</th>
                <th>Địa chỉ</th>
                <th>Toạ độ</th>
                <th>Slug</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.line}>
                  <td className="muted">{r.line}</td>
                  <td>{r.name}</td>
                  <td>{r.kind}</td>
                  <td>{[r.address, r.city].filter(Boolean).join(', ')}</td>
                  <td className="mono small">
                    <a href={`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=18/${r.lat}/${r.lng}`} target="_blank" rel="noreferrer">
                      {r.lat}, {r.lng}
                    </a>
                  </td>
                  <td className="mono small">{r.slug}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row">
            <button disabled={busy} onClick={submit}>
              {busy ? 'Đang nhập…' : `Nhập ${rows.length} quán`}
            </button>
          </div>
        </>
      )}
      {result && <p>{result}</p>}
    </Section>
  );
}
