ALTER TABLE users ADD CONSTRAINT ck_users_shared_role_email CHECK (
    lower(email) <> 'nkorganci@gmail.com'
    OR (lower(username), role) IN (
        ('admin', 'ADMIN'), ('student', 'USER'), ('teacher', 'TEACHER'),
        ('parent', 'PARENT'), ('ivmeoperator', 'OPERATOR')
    )
);

DROP INDEX ux_users_email;
CREATE UNIQUE INDEX ux_users_email ON users (lower(email))
    WHERE lower(email) <> 'nkorganci@gmail.com';

-- Changing an address invalidates proof of ownership and any outstanding link.
DELETE FROM email_verification_links l
USING users u
WHERE l.user_id = u.id AND lower(u.email) <> 'nkorganci@gmail.com'
  AND (lower(u.username), u.role) IN (
      ('admin', 'ADMIN'), ('student', 'USER'), ('teacher', 'TEACHER'),
      ('parent', 'PARENT'), ('ivmeoperator', 'OPERATOR')
  ) AND u.archived_at IS NULL;

UPDATE users
SET email = 'nkorganci@gmail.com', email_verified_at = NULL
WHERE lower(email) <> 'nkorganci@gmail.com'
  AND (lower(username), role) IN (
      ('admin', 'ADMIN'), ('student', 'USER'), ('teacher', 'TEACHER'),
      ('parent', 'PARENT'), ('ivmeoperator', 'OPERATOR')
  ) AND archived_at IS NULL;
