const { randomBytes, scryptSync, timingSafeEqual } = require('node:crypto');
const AppError = require('../errors');

module.exports = function auth() {
  const salt = randomBytes(16);
  const demoUsers = [
    ['670000000', 'owner', process.env.OWNER_PASSWORD || 'demo-owner'],
    ['670000001', 'cashier', process.env.CASHIER_PASSWORD || 'demo-cashier'],
  ];
  const users = new Map(demoUsers.map(([phone, role, password]) => [phone, {
    role, hash: scryptSync(password, salt, 64),
  }]));
  const sessions = new Map();

  return {
    login(req, res) {
      const { phone, password } = req.body || {};
      if (typeof password !== 'string' || password.length > 256) throw new AppError(401, 'Invalid login');
      const user = users.get(phone);
      const supplied = scryptSync(password, salt, 64);
      if (!user || !timingSafeEqual(user.hash, supplied)) throw new AppError(401, 'Invalid login');
      const token = randomBytes(32).toString('hex');
      const now = Date.now();
      for (const [key, value] of sessions) {
        if (value.expires <= now) sessions.delete(key);
      }
      sessions.set(token, { role: user.role, expires: now + 8 * 60 * 60 * 1000 });
      res.json({ token, role: user.role });
    },
    authenticate(req, _res, next) {
      const token = /^Bearer ([a-f0-9]{64})$/.exec(req.get('Authorization') || '')?.[1];
      const session = sessions.get(token);
      if (!session || session.expires <= Date.now()) throw new AppError(401, 'Log in first');
      req.role = session.role;
      next();
    },
    requireRole: (role) => (req, _res, next) => {
      if (req.role !== role) throw new AppError(403, 'Owner access required');
      next();
    },
  };
};
