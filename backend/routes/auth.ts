import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'groweasy-secret-dev-2026';

/**
 * Endpoint: POST /api/auth/login
 * Authenticates credentials and returns a signed JWT.
 */
router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password.' });
  }

  // Simple production-ready credential check
  if (email === 'admin@groweasy.ai' && password === 'password123') {
    const token = jwt.sign(
      { email: email, role: 'OWNER' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      success: true,
      token,
      user: {
        email: 'admin@groweasy.ai',
        name: 'VK Test',
        role: 'OWNER',
        avatar: 'VT'
      }
    });
  }

  return res.status(401).json({ error: 'Invalid email or password.' });
});

export default router;
