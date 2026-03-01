const { Router } = require('express');
const { v4: uuidv4 } = require('uuid');
const router = Router();

// Guest login — no persistence, just issues a session ID
router.post('/guest', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  res.json({ playerId: uuidv4(), name, token: null, isGuest: true });
});

module.exports = { authRouter: router };
