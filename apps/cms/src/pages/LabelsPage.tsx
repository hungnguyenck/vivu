import { useState } from 'react';
import { PLACE_KINDS } from '@vivu/shared/domain';
import { supabase } from '../supabase.ts';
import { Section, Status, must, useLoad } from '../ui.tsx';

interface Group {
  key: string;
  name_vi: string;
  name_en: string;
  source: 'staff' | 'community';
  sort: number;
}
interface Label {
  id: string;
  group_key: string;
  key: string;
  name_vi: string;
  name_en: string;
  definition_vi: string | null;
  applies_to: string[] | null;
  sort: number;
  is_active: boolean;
}

export function LabelsPage() {
  const { data, error, loading, reload } = useLoad(async () => {
    const [groups, labels] = await Promise.all([
      supabase!.from('label_groups').select('*').order('sort'),
      supabase!.from('labels').select('*').order('sort'),
    ]);
    return { groups: must(groups) as Group[], labels: must(labels) as Label[] };
  });

  async function toggle(label: Label) {
    const { error } = await supabase!.from('labels').update({ is_active: !label.is_active }).eq('id', label.id);
    if (error) alert(error.message);
    void reload();
  }

  return (
    <Section title="Label" actions={<button onClick={reload}>Tải lại</button>}>
      <p className="muted small">
        Nhóm “đội ngũ” do Vivu gắn, người dùng chỉ xác nhận. Nhóm “cộng đồng” tự bật khi đủ 5 điểm phiếu và 70% đồng ý.
      </p>
      <Status loading={loading} error={error} />
      {data?.groups.map((g) => (
        <div key={g.key} className="group">
          <h3>
            {g.name_vi} <span className="muted small">· {g.name_en} · {g.source === 'staff' ? 'đội ngũ' : 'cộng đồng'}</span>
          </h3>
          <table>
            <tbody>
              {data.labels
                .filter((l) => l.group_key === g.key)
                .map((l) => (
                  <tr key={l.id} className={l.is_active ? '' : 'inactive'}>
                    <td className="mono small">{l.key}</td>
                    <td>
                      {l.name_vi} <span className="muted">/ {l.name_en}</span>
                      {l.definition_vi && <div className="muted small">{l.definition_vi}</div>}
                    </td>
                    <td className="muted small">{l.applies_to?.join(', ') ?? 'mọi loại'}</td>
                    <td className="right">
                      <button className="ghost" onClick={() => toggle(l)}>
                        {l.is_active ? 'Tắt' : 'Bật'}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <NewLabel group={g.key} onDone={reload} />
        </div>
      ))}
    </Section>
  );
}

function NewLabel({ group, onDone }: { group: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ key: '', name_vi: '', name_en: '', definition_vi: '', applies_to: [] as string[] });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase!.from('labels').insert({
      group_key: group,
      key: form.key,
      name_vi: form.name_vi,
      name_en: form.name_en,
      definition_vi: form.definition_vi || null,
      applies_to: form.applies_to.length ? form.applies_to : null,
      sort: 100,
    });
    if (error) return alert(error.message);
    setOpen(false);
    setForm({ key: '', name_vi: '', name_en: '', definition_vi: '', applies_to: [] });
    onDone();
  }

  if (!open) {
    return (
      <button className="link" onClick={() => setOpen(true)}>
        + Thêm label
      </button>
    );
  }
  return (
    <form className="inline-form" onSubmit={save}>
      <input required placeholder="key (vd: rooftop)" pattern="[a-z0-9_]{2,40}" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} />
      <input required placeholder="Tên tiếng Việt" value={form.name_vi} onChange={(e) => setForm({ ...form, name_vi: e.target.value })} />
      <input required placeholder="English name" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
      <input placeholder="Định nghĩa (tuỳ chọn)" value={form.definition_vi} onChange={(e) => setForm({ ...form, definition_vi: e.target.value })} />
      <select
        multiple
        value={form.applies_to}
        onChange={(e) => setForm({ ...form, applies_to: Array.from(e.target.selectedOptions, (o) => o.value) })}
      >
        {PLACE_KINDS.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
      <button type="submit">Lưu</button>
      <button type="button" className="ghost" onClick={() => setOpen(false)}>
        Huỷ
      </button>
    </form>
  );
}
