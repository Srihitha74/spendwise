import { ICONS, num } from '../format';

export default function Summary({ summary }) {
  if (!summary) return null;
  const count = summary.byCategory.reduce((s, c) => s + c.count, 0);
  const top = summary.byCategory[0];
  return (
    <>
      <div className="pill">
        <div><span>Expenses</span><strong>{num(summary.total)}</strong></div>
        <div><span>Entries</span><strong>{count}</strong></div>
        <div><span>Top category</span><strong>{top ? top.category : '-'}</strong></div>
      </div>
      {top && (
        <div className="cats">
          {summary.byCategory.map((c) => (
            <div className="bar" key={c.category}>
              <span>{ICONS[c.category]} {c.category}</span>
              <div className="track"><div className="fill" style={{ width: `${(c.total / summary.total) * 100}%` }} /></div>
              <span>{num(c.total)}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}