CREATE TABLE student_progress_mail (
    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    report_date date NOT NULL,
    event_key uuid NOT NULL DEFAULT gen_random_uuid(),
    state text NOT NULL DEFAULT 'PENDING' CHECK (state IN ('PENDING','ACCEPTED','FAILED')),
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    first_attempt_at timestamptz,
    PRIMARY KEY (user_id, report_date)
);
CREATE INDEX ix_student_progress_mail_pending ON student_progress_mail (report_date,next_attempt_at) WHERE state='PENDING';
