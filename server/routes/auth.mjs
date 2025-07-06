import express from 'express';
import passport from 'passport';
import { isLoggedIn } from '../middleware/auth.mjs';

const router = express.Router();

router.get('/', isLoggedIn, (req, res) => {
  const { id, name, surname, email, role } = req.user;
  res.json({ id, name,surname, email, role });
});

router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: 'Incorrect e-mail and/or password' });

    req.login(user, (err) => {
      if (err) return next(err);
      return res.json({
        message: 'Logged in',
        user: {
          id: user.id,
          name: user.name,
          surname: user.surname,
          email: user.email,
          role: user.role
        }
      });
    });
  })(req, res, next);
});

router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.json("Logged out successfully");
  });
});

export default router; 