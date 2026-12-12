// Thin fetch wrapper: throws Error(message) with server-provided messages.
async function request(path, options = {}) {
  const res = await fetch(`/api/expenses${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.errors ? data.errors.join('. ') : data.message;
    throw new Error(detail || 'Request failed');
  }
  return data;
}

const qs = (params) => {
  const clean = Object.entries(params).filter(([, v]) => v);
  return clean.length ? `?${new URLSearchParams(clean)}` : '';
};

export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Leisure', 'Other'];
export const listExpenses = (filters) => request(qs(filters));
export const getSummary = (filters) => request(`/summary${qs(filters)}`);
export const createExpense = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`/${id}`, { method: 'DELETE' });
