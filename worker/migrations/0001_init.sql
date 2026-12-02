-- Better Auth 1.7.18 core schema generated with better-auth/db/migration.
CREATE TABLE user (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, emailVerified INTEGER NOT NULL, image TEXT, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
-- statement-breakpoint
CREATE TABLE session (id TEXT PRIMARY KEY NOT NULL, expiresAt DATE NOT NULL, token TEXT NOT NULL UNIQUE, createdAt DATE NOT NULL, updatedAt DATE NOT NULL, ipAddress TEXT, userAgent TEXT, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE);
-- statement-breakpoint
CREATE INDEX session_user ON session(userId);
-- statement-breakpoint
CREATE TABLE account (id TEXT PRIMARY KEY NOT NULL, accountId TEXT NOT NULL, providerId TEXT NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, accessToken TEXT, refreshToken TEXT, idToken TEXT, accessTokenExpiresAt DATE, refreshTokenExpiresAt DATE, scope TEXT, password TEXT, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
-- statement-breakpoint
CREATE INDEX account_user ON account(userId);
-- statement-breakpoint
CREATE TABLE verification (id TEXT PRIMARY KEY NOT NULL, identifier TEXT NOT NULL, value TEXT NOT NULL, expiresAt DATE NOT NULL, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
-- statement-breakpoint
CREATE INDEX verification_identifier ON verification(identifier);
-- statement-breakpoint
CREATE TABLE skills (id TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, name TEXT NOT NULL, description TEXT NOT NULL, content TEXT NOT NULL, version INTEGER NOT NULL, createdAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL, UNIQUE(userId,name));
-- statement-breakpoint
CREATE TABLE skill_versions (skillId TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE, version INTEGER NOT NULL, content TEXT NOT NULL, source TEXT NOT NULL CHECK(source IN ('web','mcp')), note TEXT, createdAt INTEGER NOT NULL, PRIMARY KEY(skillId,version));
-- statement-breakpoint
CREATE TABLE settings (userId TEXT PRIMARY KEY NOT NULL REFERENCES user(id) ON DELETE CASCADE, updateMode TEXT NOT NULL DEFAULT 'auto' CHECK(updateMode IN ('auto','confirm')), excerpts INTEGER NOT NULL DEFAULT 0 CHECK(excerpts IN (0,1)));
-- statement-breakpoint
CREATE TABLE oauth_clients (clientId TEXT PRIMARY KEY NOT NULL, clientName TEXT NOT NULL, redirectUris TEXT NOT NULL, createdAt INTEGER NOT NULL);
-- statement-breakpoint
CREATE TABLE oauth_codes (codeHash TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, clientId TEXT NOT NULL REFERENCES oauth_clients(clientId) ON DELETE CASCADE, redirectUri TEXT NOT NULL, codeChallenge TEXT NOT NULL, resource TEXT NOT NULL, expiresAt INTEGER NOT NULL, consumedAt INTEGER);
-- statement-breakpoint
CREATE TABLE oauth_tokens (id TEXT PRIMARY KEY NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, clientId TEXT NOT NULL REFERENCES oauth_clients(clientId) ON DELETE CASCADE, resource TEXT NOT NULL, accessTokenHash TEXT NOT NULL UNIQUE, refreshTokenHash TEXT NOT NULL UNIQUE, accessExpiresAt INTEGER NOT NULL, refreshExpiresAt INTEGER NOT NULL, createdAt INTEGER NOT NULL, lastUsedAt INTEGER);
-- statement-breakpoint
CREATE INDEX oauth_tokens_owner ON oauth_tokens(userId,clientId);
