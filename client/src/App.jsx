import { useCallback, useEffect, useState } from 'react';

const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
const emptyForm = { name: '', provider: 'AWS', team: '', monthlyBudget: '' };

async function api(path, options = {}) {
  const res = await fetch('/api' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.errors?.map((e) => `Row ${e.row}: ${e.error}`).join('; ') || 'Request failed. Is the server running?');
  }
  return data;
}

export default function App() {
  const [month, setMonth] = useState('');
  const [data, setData] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState('');

  const load = useCallback(() => api('/dashboard' + (month ? `?month=${month}` : '')), [month]);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setNotice(err.message);
      });
    return () => { active = false; };
  }, [load]);

  async function run(action, success) {
    try {
      const result = await action();
      const failed = result.errors?.map((e) => `Row ${e.row}: ${e.error}`).join('; ');
      setNotice(typeof success === 'function' ? success(result) + (failed ? `. Skipped: ${failed}` : '') : success);
      setData(await load());
    } catch (err) {
      setNotice(err.message);
    }
  }

  function addService(e) {
    e.preventDefault();
    run(async () => {
      const body = JSON.stringify({ ...form, monthlyBudget: Number(form.monthlyBudget) });
      const saved = await api('/services', { method: 'POST', body });
      setForm(emptyForm);
      return saved;
    }, 'Service added');
  }

  function uploadCsv(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    run(async () => api('/costs/upload', { method: 'POST', body: JSON.stringify({ text: await file.text() }) }),
      (r) => `Imported ${r.imported} rows`);
  }

  const remove = (service) => {
    if (window.confirm(`Delete ${service.name} and its costs?`)) {
      run(() => api(`/services/${service._id}`, { method: 'DELETE' }), 'Service deleted');
    }
  };

  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const rows = data?.services ?? [];
  const flagged = rows.filter((r) => r.spike || r.overBudget || r.missingOwner).length;

  return (
    <main>
      <header>
        <h1>CostWatch</h1>
        <label>Month <input type="month" value={month || data?.month || ''} onChange={(e) => setMonth(e.target.value)} /></label>
      </header>

      <p className="summary">
        Spent <b>{money(data?.totalSpend ?? 0)}</b> of <b>{money(data?.totalBudget ?? 0)}</b> budgeted.
        {' '}{flagged ? `${flagged} of ${rows.length} services need attention.` : 'Nothing flagged.'}
      </p>
      {notice && <p className="notice" role="status">{notice}</p>}

      <section>
        {!rows.length && <p>No services yet. Add one below, then upload its costs.</p>}
        {rows.map(({ service, amount, monthlyBudget, spike, overBudget, missingOwner }) => (
          <article key={service._id}>
            <div>
              <h2>{service.name}</h2>
              <small>{service.provider}, {service.team || 'no team'}</small>
            </div>
            <div>
              <div className="track">
                <div className={overBudget ? 'fill over' : 'fill'}
                  style={{ width: `${monthlyBudget ? Math.min(100, (amount / monthlyBudget) * 100) : amount ? 100 : 0}%` }} />
              </div>
              <small>{money(amount)} of {money(monthlyBudget)}</small>
            </div>
            <div className="flags">
              {spike && <span>Spike</span>}
              {overBudget && <span>Over budget</span>}
              {missingOwner && <span>No owner</span>}
            </div>
            <button className="link" onClick={() => remove(service)}>Delete</button>
          </article>
        ))}
      </section>

      <form onSubmit={addService}>
        <h2>Add a service</h2>
        <input placeholder="Name" aria-label="Name" required {...field('name')} />
        <select aria-label="Provider" {...field('provider')}>
          <option>AWS</option><option>GCP</option><option>Azure</option>
        </select>
        <input placeholder="Team (optional)" aria-label="Team" {...field('team')} />
        <input type="number" min="0" placeholder="Monthly budget" aria-label="Monthly budget" required {...field('monthlyBudget')} />
        <button>Add service</button>
      </form>

      <div className="upload">
        <h2>Upload costs</h2>
        <p>CSV with the columns serviceName, month (YYYY-MM) and amount.</p>
        <input type="file" accept=".csv" aria-label="Cost CSV" onChange={uploadCsv} />
      </div>
    </main>
  );
}
