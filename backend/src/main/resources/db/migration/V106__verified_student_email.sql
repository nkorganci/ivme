ALTER TABLE users ADD COLUMN email_verified_at timestamptz;

CREATE TABLE email_verification_links (
    token uuid PRIMARY KEY,
    email text NOT NULL,
    user_id bigint REFERENCES users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    sent_at timestamptz,
    failed_at timestamptz
);
CREATE INDEX ix_email_verification_address ON email_verification_links (lower(email), created_at DESC);
CREATE UNIQUE INDEX ux_email_verification_existing ON email_verification_links(user_id);
