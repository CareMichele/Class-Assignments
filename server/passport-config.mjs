import LocalStrategy from 'passport-local';
import bcrypt from 'bcrypt'; 
import { getUserByEmail, getUserById } from './dao.mjs';

export default function initPassport(passport) {
  passport.use(new LocalStrategy(
  { usernameField: 'email', passwordField: 'password' },  // <- AGGIUNGI QUESTO
  async (email, password, done) => {
    try {
      const user = await getUserByEmail(email);
      if (!user) return done(null, false, { message: 'Email non trovata' });

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return done(null, false, { message: 'Password errata' });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));


  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await getUserById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
}