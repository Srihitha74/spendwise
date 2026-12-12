const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;
let databaseReady = false;
beforeAll(async () => {
  mongod = new MongoMemoryServer();
  await mongod.start();
  await mongoose.connect(mongod.getUri());
  databaseReady = true;
}, 120000);
afterAll(async () => {
  let disconnectError;
  let stopError;

  try {
    await mongoose.disconnect();
  } catch (err) {
    disconnectError = err;
  } finally {
    if (mongod) {
      try {
        await mongod.stop();
      } catch (err) {
        stopError = err;
      }
    }
  }

  if (disconnectError && stopError) {
    throw new AggregateError([disconnectError, stopError], 'Failed to clean up both MongoDB resources');
  }
  if (disconnectError) throw disconnectError;
  if (stopError) throw stopError;
});
afterEach(async () => {
  if (!databaseReady) return;
  await Expense.deleteMany({});
});

const valid = { title: 'Lunch', amount: 12.5, category: 'Food' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(valid);
    expect(await Expense.countDocuments()).toBe(1);
  });

  it('rejects invalid input with a list of errors', async () => {
    const res = await request(app).post('/api/expenses').send({ title: 'x', amount: -5, category: 'Nope' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveLength(3);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it('ignores unknown fields', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, isAdmin: true });
    expect(res.body.isAdmin).toBeUndefined();
  });
});

describe('GET /api/expenses', () => {
  it('filters by category', async () => {
    await Expense.create([valid, { title: 'Bus', amount: 3, category: 'Transport' }]);
    const res = await request(app).get('/api/expenses?category=Transport');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Bus');
  });

  it('rejects invalid date filters', async () => {
    const res = await request(app).get('/api/expenses?from=not-a-date');
    expect(res.status).toBe(400);
  });
});

describe('PUT/DELETE /api/expenses/:id', () => {
  it('updates and validates', async () => {
    const { _id } = await Expense.create(valid);
    const ok = await request(app).put(`/api/expenses/${_id}`).send({ amount: 20 });
    expect(ok.body.amount).toBe(20);
    const bad = await request(app).put(`/api/expenses/${_id}`).send({ amount: 0 });
    expect(bad.status).toBe(400);
  });

  it('returns 404 for a missing id and 400 for a malformed id', async () => {
    const missing = await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`);
    expect(missing.status).toBe(404);
    const malformed = await request(app).delete('/api/expenses/123');
    expect(malformed.status).toBe(400);
  });

  it('deletes an expense', async () => {
    const { _id } = await Expense.create(valid);
    const res = await request(app).delete(`/api/expenses/${_id}`);
    expect(res.status).toBe(204);
    expect(await Expense.countDocuments()).toBe(0);
  });
});

describe('GET /api/expenses/summary', () => {
  it('totals by category', async () => {
    await Expense.create([valid, { title: 'Dinner', amount: 30, category: 'Food' }, { title: 'Bus', amount: 3, category: 'Transport' }]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(45.5);
    expect(res.body.byCategory[0]).toEqual({ category: 'Food', total: 42.5, count: 2 });
  });
});
