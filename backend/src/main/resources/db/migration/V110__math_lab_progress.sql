-- Matematik Laboratuvarı kaydı: konu başına durak ve soru tipi ilerlemesi, öğrencinin kendi kancaları, tekrar kartları.
-- Öğrencinin kendi çalışma izidir; soru cevapları question_attempts'tedir, bu tablodan doğru sayısı veya ustalık türetilmez.
CREATE TABLE math_lab_progress (
    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic_id varchar(80) NOT NULL CHECK (topic_id ~ '^[a-z0-9-]{1,80}$'),
    state jsonb NOT NULL CHECK (jsonb_typeof(state) = 'object'),
    revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, topic_id)
);
CREATE TRIGGER audit_math_lab_progress AFTER INSERT OR UPDATE OR DELETE ON math_lab_progress
    FOR EACH ROW EXECUTE FUNCTION audit_user_record();
