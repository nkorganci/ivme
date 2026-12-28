package com.hedefyks.mockexam;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hedefyks.common.ApiException;
import java.sql.Date;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Deneme kaydı deneme başına tek satırdır. İstatistik ön yüzde hesaplanır; sunucu yalnız sayıların tutarlılığını denetler. */
@Service
public class MockExamService {
    public record Subject(String section, String name, Integer questions, Integer correct, Integer wrong, Integer blank) {}

    public record Topic(String section, String subject, String code, String name, Integer correct, Integer wrong, Integer blank) {}

    public record Exam(Long id, Long revision, LocalDate examDate, String name, List<Subject> subjects, List<Topic> topics) {}

    private static final Set<String> SECTIONS = Set.of("TYT", "AYT", "DİĞER");
    private static final int MAX_EXAMS = 300;
    private static final int MAX_SUBJECTS = 60;
    private static final int MAX_TOPICS = 600;
    private static final int MAX_QUESTIONS = 200;

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public MockExamService(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> all(long userId) {
        List<Exam> exams = jdbc.query("SELECT id, revision, exam_date, name, subjects::text, topics::text "
                        + "FROM mock_exam_results WHERE user_id = ? ORDER BY exam_date, id",
                (rs, row) -> new Exam(rs.getLong(1), rs.getLong(2), rs.getDate(3).toLocalDate(), rs.getString(4),
                        read(rs.getString(5), new TypeReference<List<Subject>>() {}),
                        read(rs.getString(6), new TypeReference<List<Topic>>() {})), userId);
        return Map.of("exams", exams);
    }

    @Transactional
    public Map<String, Object> create(long userId, Exam exam) {
        validate(exam);
        Integer count = jdbc.queryForObject("SELECT count(*) FROM mock_exam_results WHERE user_id = ?", Integer.class, userId);
        if (count != null && count >= MAX_EXAMS) throw ApiException.badRequest("Deneme kaydında yer kalmadı.");
        List<Long> saved = jdbc.queryForList("INSERT INTO mock_exam_results(user_id, exam_date, name, subjects, topics) "
                        + "VALUES (?, ?, ?, ?::jsonb, ?::jsonb) ON CONFLICT DO NOTHING RETURNING id", Long.class,
                userId, Date.valueOf(exam.examDate()), exam.name().strip(), write(exam.subjects()), write(topics(exam)));
        if (saved.isEmpty()) throw ApiException.conflict("Bu tarih ve adla bir deneme zaten kayıtlı.");
        return Map.of("id", saved.getFirst(), "revision", 1);
    }

    @Transactional
    public Map<String, Object> update(long userId, long id, Exam exam) {
        validate(exam);
        Integer clash = jdbc.queryForObject("SELECT count(*) FROM mock_exam_results WHERE user_id = ? AND exam_date = ? AND name = ? AND id <> ?",
                Integer.class, userId, Date.valueOf(exam.examDate()), exam.name().strip(), id);
        if (clash != null && clash > 0) throw ApiException.conflict("Bu tarih ve adla bir deneme zaten kayıtlı.");
        List<Long> saved = jdbc.queryForList("UPDATE mock_exam_results SET exam_date = ?, name = ?, subjects = ?::jsonb, topics = ?::jsonb, "
                        + "revision = revision + 1, updated_at = now() WHERE id = ? AND user_id = ? AND revision = ? RETURNING revision", Long.class,
                Date.valueOf(exam.examDate()), exam.name().strip(), write(exam.subjects()), write(topics(exam)), id, userId, exam.revision());
        if (saved.isEmpty()) throw ApiException.conflict("Deneme kaydı başka bir yerde değişmiş veya silinmiş. Sayfayı yenile.");
        return Map.of("id", id, "revision", saved.getFirst());
    }

    @Transactional
    public void delete(long userId, long id) {
        if (jdbc.update("DELETE FROM mock_exam_results WHERE id = ? AND user_id = ?", id, userId) == 0)
            throw ApiException.notFound("Deneme kaydı bulunamadı.");
    }

    private static List<Topic> topics(Exam exam) {
        return exam.topics() == null ? List.of() : exam.topics();
    }

    private void validate(Exam exam) {
        if (exam.examDate() == null || exam.examDate().getYear() < 2000 || exam.examDate().getYear() > 2100)
            throw ApiException.badRequest("Deneme tarihi geçersiz.");
        text(exam.name(), 120, "Deneme adı");
        if (exam.subjects() == null || exam.subjects().isEmpty() || exam.subjects().size() > MAX_SUBJECTS)
            throw ApiException.badRequest("Deneme 1–" + MAX_SUBJECTS + " ders içermeli.");
        Set<String> subjects = new HashSet<>();
        for (Subject subject : exam.subjects()) {
            if (subject == null || !SECTIONS.contains(subject.section())) throw ApiException.badRequest("Bölüm TYT, AYT veya DİĞER olmalı.");
            text(subject.name(), 60, "Ders adı");
            int sum = count(subject.correct()) + count(subject.wrong()) + count(subject.blank());
            if (count(subject.questions()) == 0 || sum != subject.questions())
                throw ApiException.badRequest(subject.name() + ": doğru, yanlış ve boş toplamı soru sayısına eşit olmalı.");
            if (!subjects.add(subject.section() + "|" + subject.name()))
                throw ApiException.badRequest(subject.name() + " dersi iki kez girilmiş.");
        }
        if (topics(exam).size() > MAX_TOPICS) throw ApiException.badRequest("En çok " + MAX_TOPICS + " konu satırı girilebilir.");
        for (Topic topic : topics(exam)) {
            if (topic == null || !subjects.contains(topic.section() + "|" + topic.subject()))
                throw ApiException.badRequest("Konu satırının dersi denemede yok.");
            text(topic.name(), 400, "Konu adı");
            if (topic.code() != null && (topic.code().length() > 30 || topic.code().indexOf('\0') >= 0))
                throw ApiException.badRequest("Konu kodu geçersiz.");
            if (count(topic.correct()) + count(topic.wrong()) + count(topic.blank()) == 0)
                throw ApiException.badRequest(topic.name() + ": en az bir soru girilmeli.");
        }
    }

    private static int count(Integer value) {
        if (value == null || value < 0 || value > MAX_QUESTIONS)
            throw ApiException.badRequest("Soru sayıları 0 ile " + MAX_QUESTIONS + " arasında tam sayı olmalı.");
        return value;
    }

    private static void text(String value, int max, String label) {
        if (value == null || value.isBlank() || value.length() > max || value.indexOf('\0') >= 0) // jsonb NUL saklamaz
            throw ApiException.badRequest(label + " 1–" + max + " karakter olmalı.");
    }

    private <T> T read(String text, TypeReference<T> type) {
        try { return mapper.readValue(text, type); } catch (JsonProcessingException error) { throw new IllegalStateException(error); }
    }

    private String write(Object value) {
        try { return mapper.writeValueAsString(value); } catch (JsonProcessingException error) { throw new IllegalStateException(error); }
    }
}
