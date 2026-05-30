/**
 * OAuth2/OIDC Authentication
 * Enterprise authentication with Google, Microsoft, and SAML
 */

import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { User } from '../models/user';
import { verify } from 'jsonwebtoken';

// JWT Strategy
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || 'secret'
}, async (payload, done) => {
  try {
    const user = await User.findById(payload.sub);
    if (user) {
      return done(null, user);
    }
    return done(null, false);
  } catch (error) {
    return done(error, false);
  }
}));

// Google OAuth2 Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
  passReqToCallback: true
}, async (req, accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ 
      $or: [
        { 'oauthProviders.google.id': profile.id },
        { email: profile.emails[0].value }
      ]
    });

    if (!user) {
      // Create new user
      user = await User.create({
        username: profile.emails[0].value.split('@')[0],
        email: profile.emails[0].value,
        fullName: profile.displayName,
        avatarUrl: profile.photos[0]?.value,
        oauthProviders: {
          google: {
            id: profile.id,
            accessToken,
            refreshToken
          }
        },
        tenantId: req.body.tenantId || process.env.DEFAULT_TENANT_ID,
        role: 'user',
        status: 'active',
        emailVerified: true
      });
    } else {
      // Update existing user
      user.oauthProviders = {
        ...user.oauthProviders,
        google: {
          id: profile.id,
          accessToken,
          refreshToken
        }
      };
      user.avatarUrl = profile.photos[0]?.value || user.avatarUrl;
      await user.save();
    }

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// Microsoft OAuth2 Strategy
passport.use(new MicrosoftStrategy({
  clientID: process.env.MICROSOFT_CLIENT_ID,
  clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
  callbackURL: process.env.MICROSOFT_CALLBACK_URL || '/auth/microsoft/callback',
  passReqToCallback: true
}, async (req, accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ 
      $or: [
        { 'oauthProviders.microsoft.id': profile.id },
        { email: profile.emails[0].value }
      ]
    });

    if (!user) {
      // Create new user
      user = await User.create({
        username: profile.emails[0].value.split('@')[0],
        email: profile.emails[0].value,
        fullName: profile.displayName,
        oauthProviders: {
          microsoft: {
            id: profile.id,
            accessToken,
            refreshToken
          }
        },
        tenantId: req.body.tenantId || process.env.DEFAULT_TENANT_ID,
        role: 'user',
        status: 'active',
        emailVerified: true
      });
    } else {
      // Update existing user
      user.oauthProviders = {
        ...user.oauthProviders,
        microsoft: {
          id: profile.id,
          accessToken,
          refreshToken
        }
      };
      await user.save();
    }

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// Helper functions
export function generateToken(user: any): string {
  return verify({
    sub: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId
  }, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
}

export function generateRefreshToken(user: any): string {
  return verify({
    sub: user.id
  }, process.env.JWT_REFRESH_SECRET || 'refresh_secret', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  });
}

export async function verifyToken(token: string): Promise<any> {
  return new Promise((resolve, reject) => {
    verify(token, process.env.JWT_SECRET || 'secret', (err, decoded) => {
      if (err) {
        reject(err);
      } else {
        resolve(decoded);
      }
    });
  });
}

export default passport;
