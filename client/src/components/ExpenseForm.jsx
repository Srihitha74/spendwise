import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api';

const today = () => {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const emptyForm = () => ({ title: '', amount: '', category: 'Food', date: today(), note: '' });

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setError('');
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10), note: editing.note || '' } : emptyForm());
  }, [editing]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit({ ...form, amount: Number(form.amount) });
      if (!editing) setForm(emptyForm());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
      <label>Title<input name="title" value={form.title} onChange={set} placeholder="Groceries" required /></label>
      <div className="row">
        <label>Amount<input name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={set} required /></label>
        <label>Date<input name="date" type="date" value={form.date} onChange={set} required /></label>
      </div>
      <label>Category
        <select name="category" value={form.category} onChange={set}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Note (optional)<input name="note" value={form.note} onChange={set} /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}