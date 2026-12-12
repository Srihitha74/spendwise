import { ICONS, dayLabel, num } from '../format';

// Expenses arrive sorted newest-first, so consecutive grouping by day works.
const groupByDay = (expenses) => {
  const groups = [];
  expenses.forEach((e) => {
    const label = dayLabel(e.date);
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.items.push(e);
      last.total += e.amount;
    } else groups.push({ label, items: [e], total: e.amount });
  });
  return groups;
};

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (!expenses.length) return <p className="empty">No expenses yet. Tap the + button to add your first one.</p>;
  return (
    <div className="days">
      {groupByDay(expenses).map((g) => (
        <section key={g.label}>
          <div className="day-head"><span>{g.label}</span><span>Daily Expenses: {num(g.total)}</span></div>
          <ul className="list">
            {g.items.map((e) => (
              <li key={e._id}>
                <span className="icon" aria-hidden="true">{ICONS[e.category]}</span>
                <div className="info">
                  <strong>{e.title}</strong>
                  <span className="meta">{e.category}{e.note ? ` | ${e.note}` : ''}</span>
                </div>
                <span className="amount">-{num(e.amount)}</span>
                <div className="actions">
                  <button onClick={() => onEdit(e)}>Edit</button>
                  <button className="del" onClick={() => onDelete(e)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}