const crypto = require('crypto');
const createStore = require('./store');

function dateString(date) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return [days[date.getUTCDay()], months[date.getUTCMonth()],
    String(date.getUTCDate()).padStart(2, '0'), date.getUTCFullYear()].join(' ');
}

module.exports = function registerRoutes(app) {
  const { data, save } = createStore('tracker.json', { users: [] });
  app.use(require('express').urlencoded({ extended: false }));
  app.use(require('express').json());
  const publicUser = user => ({ username: user.username, _id: user._id });

  app.post('/api/users', (req, res) => {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    if (!username) return res.status(400).json({ error: 'Username required' });
    const user = { username, _id: crypto.randomBytes(12).toString('hex'), exercises: [] };
    data.users.push(user);
    save();
    res.json(publicUser(user));
  });
  app.get('/api/users', (req, res) => res.json(data.users.map(publicUser)));

  app.post('/api/users/:id/exercises', (req, res) => {
    const user = data.users.find(item => item._id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const duration = Number(req.body.duration);
    const date = req.body.date ? new Date(req.body.date) : new Date();
    if (!description || !Number.isFinite(duration) || duration <= 0 || Number.isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Invalid exercise' });
    }
    user.exercises.push({ description, duration, date: date.toISOString() });
    save();
    res.json({ ...publicUser(user), description, duration, date: dateString(date) });
  });

  app.get('/api/users/:id/logs', (req, res) => {
    const user = data.users.find(item => item._id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const from = req.query.from ? new Date(req.query.from) : null;
    const to = req.query.to ? new Date(req.query.to) : null;
    const limit = req.query.limit === undefined ? null : Number(req.query.limit);
    if ((from && Number.isNaN(from.getTime())) || (to && Number.isNaN(to.getTime())) ||
        (limit !== null && (!Number.isInteger(limit) || limit < 0))) {
      return res.status(400).json({ error: 'Invalid query' });
    }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) to.setUTCHours(23, 59, 59, 999);
    let exercises = user.exercises.filter(item => {
      const time = new Date(item.date).getTime();
      return (!from || time >= from.getTime()) && (!to || time <= to.getTime());
    });
    if (limit !== null) exercises = exercises.slice(0, limit);
    const log = exercises.map(item => ({ ...item, date: dateString(new Date(item.date)) }));
    res.json({ ...publicUser(user), count: log.length, log });
  });
};
