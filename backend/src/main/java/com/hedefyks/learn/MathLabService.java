package com.hedefyks.learn;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hedefyks.common.ApiException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowCallbackHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Laboratuvar kaydı konu başına tek satırdır. Sürümü eskimiş yazma reddedilir; istemci yeni hali okuyup birleştirir
 * (frontend/src/interactive/math/record.js). Sunucu içeriği yorumlamaz, yalnız biçimini ve boyutunu denetler.
 */
@Service
public class MathLabService {
    private static final Pattern TOPIC = Pattern.compile("^[a-z0-9-]{1,80}$");
    private static final Set<String> PARTS = Set.of("stops", "types", "hooks", "cards", "last");
    private static final int MAX_STATE = 65_536;
    private static final int MAX_TOPICS = 200;

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public MathLabService(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> all(long userId) {
        Map<String, Object> topics = new LinkedHashMap<>();
        jdbc.query("SELECT topic_id, state::text, revision FROM math_lab_progress WHERE user_id = ? ORDER BY topic_id",
                (RowCallbackHandler) rs ->
                        topics.put(rs.getString(1), Map.of("state", read(rs.getString(2)), "revision", rs.getLong(3))), userId);
        return Map.of("topics", topics);
    }

    @Transactional
    public Map<String, Object> save(long userId, String topicId, JsonNode state, Long revision) {
        if (!TOPIC.matcher(topicId).matches()) throw ApiException.badRequest("Konu kimliği geçersiz.");
        String text = validated(state);
        List<Long> saved;
        if (revision == null || revision == 0) {
            Integer topics = jdbc.queryForObject("SELECT count(*) FROM math_lab_progress WHERE user_id = ?", Integer.class, userId);
            if (topics != null && topics >= MAX_TOPICS) throw ApiException.badRequest("Laboratuvar kaydında yer kalmadı.");
            saved = jdbc.queryForList("INSERT INTO math_lab_progress(user_id, topic_id, state) VALUES (?, ?, ?::jsonb) "
                    + "ON CONFLICT DO NOTHING RETURNING revision", Long.class, userId, topicId, text);
        } else {
            saved = jdbc.queryForList("UPDATE math_lab_progress SET state = ?::jsonb, revision = revision + 1, updated_at = now() "
                    + "WHERE user_id = ? AND topic_id = ? AND revision = ? RETURNING revision", Long.class, text, userId, topicId, revision);
        }
        if (saved.isEmpty()) throw ApiException.conflict("Laboratuvar kaydın başka bir cihazda değişmiş.");
        return Map.of("revision", saved.getFirst());
    }

    private String validated(JsonNode state) {
        if (state == null || !state.isObject()) throw ApiException.badRequest("Laboratuvar kaydı bir nesne olmalı.");
        state.fields().forEachRemaining(part -> {
            if (!PARTS.contains(part.getKey()) || !part.getValue().isObject())
                throw ApiException.badRequest("Laboratuvar kaydında tanınmayan alan var.");
        });
        String text = write(state);
        if (text.length() > MAX_STATE) throw ApiException.badRequest("Laboratuvar kaydı çok uzun.");
        if (text.contains("\\u0000")) throw ApiException.badRequest("Laboratuvar kaydında geçersiz karakter var."); // jsonb NUL saklamaz
        return text;
    }

    private JsonNode read(String text) {
        try { return mapper.readTree(text); } catch (JsonProcessingException error) { throw new IllegalStateException(error); }
    }

    private String write(JsonNode value) {
        try { return mapper.writeValueAsString(value); } catch (JsonProcessingException error) { throw new IllegalStateException(error); }
    }
}
