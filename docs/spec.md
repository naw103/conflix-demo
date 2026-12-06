# Notes API: authentication spec

## 1. Scope
Email and password sign-in for the Notes web app. Single sign-on is out of scope.

## 2. Sessions
### 2.1 Idle timeout
A session expires after 30 minutes without a request. Any authenticated request extends it.

### 2.2 Remember me
There is no "remember me" option. Every session follows the idle timeout in 2.1.

### 2.3 Storage
Sessions are stored in Redis with a TTL equal to the idle timeout. Nothing about a session is written to Postgres.

### 2.4 Sign out
Signing out deletes the session immediately on the server.

## 3. Rate limits
Sign-in attempts are limited to 5 per minute per IP address. The sixth attempt within a minute gets HTTP 429.

## 4. Passwords
Passwords are hashed with bcrypt, cost 12. Plain-text passwords are never logged.

## 5. Audit
Every successful and failed sign-in writes an audit event with the user id (if known), IP address and timestamp.
