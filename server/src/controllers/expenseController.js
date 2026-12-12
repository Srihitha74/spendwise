const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const { HttpError } = require('../middleware/errorHandler');

// Wraps async handlers so rejected promises reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const buildFilter = ({ category, from, to }) => {
  const filter = {};
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
    if (Object.values(filter.date).some((d) => Number.isNaN(d.getTime()))) {
      throw new HttpError(400, 'from/to must be valid dates');
    }
  }
  return filter;
};

const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid expense id');
};

// Only these fields can be set by clients (prevents mass-assignment).
const pick = ({ title, amount, category, date, note }) => {
  const data = { title, amount, category, date, note };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

exports.list = wrap(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

exports.create = wrap(async (req, res) => {
  const expense = await Expense.create(pick(req.body));
  res.status(201).json(expense);
});

exports.update = wrap(async (req, res) => {
  assertId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!expense) throw new HttpError(404, 'Expense not found');
  res.json(expense);
});

exports.remove = wrap(async (req, res) => {
  assertId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw new HttpError(404, 'Expense not found');
  res.status(204).end();
});

exports.summary = wrap(async (req, res) => {
  const byCategory = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const total = byCategory.reduce((sum, c) => sum + c.total, 0);
  res.json({
    total: Math.round(total * 100) / 100,
    byCategory: byCategory.map((c) => ({
      category: c._id,
      total: Math.round(c.total * 100) / 100,
      count: c.count,
    })),
  });
});
