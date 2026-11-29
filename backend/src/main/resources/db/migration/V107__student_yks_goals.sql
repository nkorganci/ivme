CREATE TABLE student_yks_goals (
    user_id bigint PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    exam_date date NOT NULL,
    area text NOT NULL CHECK (area IN ('TYT','SAY','EA','SOZ','DIL')),
    tyt_target numeric(5,2) NOT NULL CHECK (tyt_target BETWEEN 0 AND 120),
    ayt_target numeric(5,2) CHECK (ayt_target BETWEEN 0 AND 80),
    weekly_hours integer NOT NULL CHECK (weekly_hours BETWEEN 1 AND 60),
    started_on date NOT NULL,
    CHECK (started_on < exam_date),
    CHECK ((area = 'TYT') = (ayt_target IS NULL))
);
CREATE TABLE student_mixed_practice (
    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    study_date date NOT NULL,
    session_id bigint NOT NULL REFERENCES study_sessions(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id,study_date)
);
