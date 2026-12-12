import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Summary from './components/Summary';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: '', from: '', to: '' });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);

    try {
      setError('');
      setLoadError('');
      const [list, sum] = await Promise.all([api.listExpenses(filters), api.getSummary(filters)]);
      if (id !== requestId.current) return;
      setExpenses(list);
      setSummary(sum);
      setHasLoaded(true);
    } catch (err) {
      if (id === requestId.current) {
        setLoadError(err instanceof Error && err.message ? err.message : 'Unable to load expenses.');
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  const closeForm = () => { setEditing(null); setShowForm(false); };
  const edit = (expense) => { setEditing(expense); setShowForm(true); };

  const save = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    closeForm();
    await load();
  };

  const remove = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.deleteExpense(expense._id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <main className="app">
      <header><h1>Spendwise</h1></header>
      <Summary summary={summary} />
      <div className="filters">
        <select name="category" value={filters.category} onChange={setFilter} aria-label="Filter by category">
          <option value="">All categories</option>
          {api.CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" name="from" value={filters.from} onChange={setFilter} aria-label="From date" />
        <input type="date" name="to" value={filters.to} onChange={setFilter} aria-label="To date" />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!hasLoaded ? (
        loading ? (
          <p className="empty">Loading…</p>
        ) : (
          <>
            <p className="error" role="alert">{loadError || 'Unable to load expenses.'}</p>
            <button type="button" onClick={() => load()}>Retry</button>
          </>
        )
      ) : (
        <>
          {loadError && <p className="error" role="alert">{loadError}</p>}
          {loading && <p className="empty">Refreshing…</p>}
          {loadError && !loading && (
            <button type="button" onClick={() => load()}>Retry</button>
          )}
          <ExpenseList expenses={expenses} onEdit={edit} onDelete={remove} />
        </>
      )}

      <button className="fab" onClick={() => setShowForm(true)} aria-label="Add expense">+</button>

      {showForm && (
        <div className="overlay" onClick={closeForm}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <ExpenseForm editing={editing} onSubmit={save} onCancel={closeForm} />
          </div>
        </div>
      )}
    </main>
  );
}