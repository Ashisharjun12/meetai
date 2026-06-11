import passport from 'passport';
import { Strategy as MicrosoftStrategy } from 'passport-microsoft';
import { _config } from '../../config/config.js';
import { logger } from '../../utils/logger.js';

export const initMicrosoftStrategy = () => {
  if (!_config.MICROSOFT_CLIENT_ID || !_config.MICROSOFT_CLIENT_SECRET) {
    logger.warn('Microsoft OAuth credentials missing. Microsoft login will not work.');
    return;
  }

  passport.use(
    new MicrosoftStrategy(
      {
        clientID: _config.MICROSOFT_CLIENT_ID!,
        clientSecret: _config.MICROSOFT_CLIENT_SECRET!,
        callbackURL: _config.MICROSOFT_CALLBACK_URL!,
        scope: ['user.read'],
        passReqToCallback: true,
      },
      async (_req: any, _accessToken: any, _refreshToken: any, profile: any, done: any) => {
        try {
          const id = profile.id;
          const displayName = profile.displayName;
          const email = profile.emails?.[0]?.value || profile._json?.userPrincipalName;

          if (!email) {
            return done(new Error('No email found in Microsoft profile'), false);
          }

          // Return the normalized profile data
          const microsoftUser = {
            id,
            name: displayName,
            email,
            avatar: null 
          };

          return done(null, microsoftUser as any);
        } catch (error) {
          return done(error as Error, false);
        }
      }
    )
  );
};
