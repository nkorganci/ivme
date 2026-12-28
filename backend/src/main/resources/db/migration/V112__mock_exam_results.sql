-- Deneme Analizi: öğrencinin kendi girdiği kurum denemesi sonuçları (ders satırları ve varsa konu dökümü).
-- Uygulamadaki sınav ve soru cevaplarından bağımsızdır; onlardan ne okur ne de onlara sayım ekler.
CREATE TABLE mock_exam_results (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_date date NOT NULL,
    name varchar(120) NOT NULL CHECK (btrim(name) <> ''),
    subjects jsonb NOT NULL CHECK (jsonb_typeof(subjects) = 'array'),
    topics jsonb NOT NULL CHECK (jsonb_typeof(topics) = 'array'),
    revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, exam_date, name)
);
CREATE TRIGGER audit_mock_exam_results AFTER INSERT OR UPDATE OR DELETE ON mock_exam_results
    FOR EACH ROW EXECUTE FUNCTION audit_user_record();
