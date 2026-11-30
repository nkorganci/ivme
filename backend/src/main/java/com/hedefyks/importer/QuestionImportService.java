package com.hedefyks.importer;

import com.hedefyks.importer.ImportReport.Issue;
import com.hedefyks.importer.QuestionFileParser.Parsed;
import com.hedefyks.importer.QuestionFileParser.RawRow;
import com.hedefyks.question.ExamType;
import com.hedefyks.question.Question;
import com.hedefyks.question.QuestionBank;
import com.hedefyks.question.QuestionRepository;
import com.hedefyks.storage.ImageStorage;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * CSV/JSON'dan soru içe aktarma. Önce TÜM satırlar doğrulanır; tek bir hata bile varsa hiçbir şey yazılmaz.
 * Var olan sorular INSERT_ONLY modunda asla değişmez; UPSERT modunda değişiklikler raporlanır.
 * (Geçmiş sınav sonuçları soru değişse de etkilenmez; bkz. exam_questions kopyaları.)
 */
@Service
public class QuestionImportService {

    static final int MAX_ISSUES = 1000;
    private static final Set<String> KNOWN = Set.of("code", "exam_type", "subject", "topic", "year",
            "source", "image", "correct_answer", "choice_count", "solution_url", "active", "bank", "solution_image");
    private static final List<String> REQUIRED = List.of("code", "exam_type", "subject", "image", "correct_answer");
    private static final Pattern CODE = Pattern.compile("^[\\p{L}\\p{N}_.-]+$");

    private final QuestionFileParser parser;
    private final QuestionRepository questions;
    private final ImageStorage images;
    private final TransactionTemplate tx;
    private final ResourceIntake intake;
    private final org.springframework.jdbc.core.JdbcTemplate jdbc;

    public QuestionImportService(QuestionFileParser parser, QuestionRepository questions, ImageStorage images,
                                 TransactionTemplate tx, ResourceIntake intake,org.springframework.jdbc.core.JdbcTemplate jdbc) {
        this.parser = parser;
        this.questions = questions;
        this.images = images;
        this.tx = tx;
        this.intake = intake;
        this.jdbc = jdbc;
    }

    /** Doğrulanmış satır. */
    private record Candidate(int row, String code, QuestionBank bank, ExamType examType, String subject, String topic,
                             Integer year, String source, String image, String solutionImage, String correctAnswer,
                             int choiceCount, String solutionUrl, boolean active) {
        Candidate inactive() {return new Candidate(row,code,bank,examType,subject,topic,year,source,image,solutionImage,correctAnswer,choiceCount,solutionUrl,false);}
    }

    /** Toplanan sorunlar; listeler sınırlı, sayaçlar tam. */
    private static final class Issues {
        final List<Issue> errors = new ArrayList<>();
        final List<Issue> warnings = new ArrayList<>();
        int errorCount;
        int warningCount;

        void error(int row, String code, String field, String message) {
            errorCount++;
            if (errors.size() < MAX_ISSUES) errors.add(new Issue(row, code, field, message));
        }

        void warn(int row, String code, String field, String message) {
            warningCount++;
            if (warnings.size() < MAX_ISSUES) warnings.add(new Issue(row, code, field, message));
        }
    }

    private record Plan(List<Question> inserts, int updated, int skipped) {}

    public ImportReport run(byte[] fileBytes, String filename, ImportMode mode, boolean dryRun) {
        Issues issues = new Issues();
        Parsed parsed;
        try {
            parsed = parser.parse(fileBytes, filename);
        } catch (IOException e) {
            issues.error(0, null, null, e.getMessage());
            return report(dryRun, mode, false, 0, new Plan(List.of(), 0, 0), issues);
        }

        checkHeader(parsed.header(), issues);
        List<Candidate> candidates = new ArrayList<>();
        if (issues.errorCount == 0) {
            Map<String, Integer> firstRow = new HashMap<>();
            for (RawRow raw : parsed.rows()) {
                Candidate c = validate(raw, issues);
                if (c == null) continue;
                Integer first = firstRow.putIfAbsent(c.code(), c.row());
                if (first != null) {
                    issues.error(c.row(), c.code(), "code", "Bu kod dosyada tekrar ediyor (ilk geçtiği kayıt: " + first + ").");
                } else {
                    candidates.add(c);
                }
            }
        }

        var cancelled=new java.util.HashSet<>(jdbc.queryForList("SELECT question_code FROM learning_catalog.official_question_corrections WHERE official_status='cancelled'",String.class));
        candidates.replaceAll(c->{if(c.active() && cancelled.contains(c.code())) {
            issues.warn(c.row(),c.code(),"active","Resmî iptal kaydı korundu; soru yeniden etkinleştirilmedi.");return c.inactive();
        }return c;});
        Plan plan = plan(candidates, loadExisting(candidates), mode, issues);
        Map<String,Map<String,Object>> drafts=new LinkedHashMap<>();
        if(issues.errorCount==0) {
            var metadata=new ArrayList<Map<String,Object>>();
            for(var c:candidates) {
                var row=new LinkedHashMap<String,Object>();row.put("kind","QUESTION");row.put("code",c.code());row.put("exam",c.examType().name());
                row.put("subject",c.subject());row.put("topic",c.topic());row.put("bank",c.bank().name());row.put("image",c.image());
                row.put("source",c.source());row.put("active",c.active());row.put("available",images.exists(c.image()));metadata.add(row);
            }
            try{drafts.putAll(intake.validate(metadata));}
            catch(IllegalStateException failure){issues.error(0,null,"labels",failure.getMessage());}
        }
        boolean apply = !dryRun && issues.errorCount == 0;
        if (apply) {
            tx.executeWithoutResult(status -> {
                // Aynı planı yönetilen (tx içindeki) varlıklarla yeniden uygula: güncellemeler commit'te yazılır
                var existing=loadExisting(candidates);
                var changed=candidates.stream().filter(c->!existing.containsKey(c.code()) || mode!=ImportMode.INSERT_ONLY && !diff(existing.get(c.code()),c).isEmpty()).map(Candidate::code).toList();
                Plan live = plan(candidates, existing, mode, new Issues());
                questions.saveAll(live.inserts());
                questions.flush();
                changed.forEach(code->intake.stage(code,drafts.get(code)));
            });
        }
        if(issues.errorCount==0 && !drafts.isEmpty())issues.warn(0,null,"labels","Ortak etiketler doğrulandı; yeni/değişen kayıtlar katalog yayını için etiket kuyruğuna alınır.");
        return report(dryRun, mode, apply, parsed.rows().size(), plan, issues);
    }

    // ------------------------------------------------------------------ doğrulama

    private void checkHeader(List<String> header, Issues issues) {
        if (header.isEmpty()) {
            issues.error(1, null, null, "Dosya boş veya başlık satırı yok.");
            return;
        }
        for (String required : REQUIRED) {
            if (!header.contains(required)) {
                issues.error(1, null, required, "Zorunlu sütun eksik: " + required);
            }
        }
        for (String h : header) {
            if (!KNOWN.contains(h)) issues.warn(1, null, h, "Bilinmeyen sütun yok sayıldı: " + h);
        }
    }

    private Candidate validate(RawRow raw, Issues issues) {
        Map<String, String> v = raw.values();
        int row = raw.row();
        String code = v.getOrDefault("code", "");
        int before = issues.errorCount;

        if (raw.extraColumns() > 0) {
            issues.error(row, code, null, "Satırda başlıktan fazla sütun var (tırnak veya ayraç hatası olabilir).");
        }
        if (code.isEmpty()) issues.error(row, null, "code", "Zorunlu alan boş: code");
        else if (code.length() > 60) issues.error(row, code, "code", "Kod en fazla 60 karakter olabilir.");
        else if (!CODE.matcher(code).matches()) issues.error(row, code, "code", "Kod yalnız harf, rakam, _ . - içerebilir.");

        ExamType examType = null;
        String et = v.getOrDefault("exam_type", "").toUpperCase(Locale.ROOT);
        if (et.isEmpty()) issues.error(row, code, "exam_type", "Zorunlu alan boş: exam_type");
        else try { examType = ExamType.valueOf(et); }
        catch (IllegalArgumentException e) { issues.error(row, code, "exam_type", "exam_type TYT veya AYT olmalı: " + et); }

        String subject = required(v, "subject", 80, row, code, issues);
        String topic = optional(v, "topic", 160, row, code, issues);
        String source = optional(v, "source", 200, row, code, issues);

        Integer year = null;
        String y = v.getOrDefault("year", "");
        if (!y.isEmpty()) {
            try {
                year = Integer.valueOf(y);
                if (year < 1990 || year > 2100) throw new NumberFormatException();
            } catch (NumberFormatException e) {
                year = null;
                issues.error(row, code, "year", "year 1990–2100 arasında bir sayı olmalı: " + y);
            }
        }

        String image = v.getOrDefault("image", "").replace('\\', '/');
        while (image.startsWith("/")) image = image.substring(1);
        if (image.isEmpty()) issues.error(row, code, "image", "Zorunlu alan boş: image");
        else if (image.length() > 300) issues.error(row, code, "image", "Görsel yolu en fazla 300 karakter olabilir.");
        else if (image.contains("..") || image.matches("^[A-Za-z]:.*")) {
            issues.error(row, code, "image", "Görsel yolu klasör dışına çıkamaz; kök klasöre göre göreli olmalı.");
        } else if (!images.exists(image)) {
            issues.warn(row, code, "image", "Görsel dosyası resim klasöründe bulunamadı: " + image);
        }

        // Çözüm görseli (isteğe bağlı): aynı yol kuralları; dosya yoksa yalnız uyarı
        String solutionImage = v.getOrDefault("solution_image", "").replace('\\', '/');
        while (solutionImage.startsWith("/")) solutionImage = solutionImage.substring(1);
        if (solutionImage.isEmpty()) {
            solutionImage = null;
        } else if (solutionImage.length() > 300) {
            issues.error(row, code, "solution_image", "Çözüm görseli yolu en fazla 300 karakter olabilir.");
        } else if (solutionImage.contains("..") || solutionImage.matches("^[A-Za-z]:.*")) {
            issues.error(row, code, "solution_image", "Çözüm görseli yolu klasör dışına çıkamaz; kök klasöre göre göreli olmalı.");
        } else if (!images.exists(solutionImage)) {
            issues.warn(row, code, "solution_image", "Çözüm görseli resim klasöründe bulunamadı: " + solutionImage);
        }

        QuestionBank bank = QuestionBank.CIKMIS;
        String bk = v.getOrDefault("bank", "").toUpperCase(Locale.ROOT);
        if (!bk.isEmpty()) {
            switch (bk) {
                case "CIKMIS" -> bank = QuestionBank.CIKMIS;
                case "OGM" -> bank = QuestionBank.OGM;
                case "MEBI_PRACTICE_2" -> issues.error(row, code, "bank", "Pratik 2 aktarımı kapalı.");
                default -> issues.error(row, code, "bank", "bank CIKMIS veya OGM olmalı: " + bk);
            }
        }

        int choiceCount = 5;
        String cc = v.getOrDefault("choice_count", "");
        if (!cc.isEmpty()) {
            try {
                choiceCount = Integer.parseInt(cc);
                if (choiceCount < 4 || choiceCount > 5) throw new NumberFormatException();
            } catch (NumberFormatException e) {
                choiceCount = 5;
                issues.error(row, code, "choice_count", "choice_count 4 veya 5 olmalı: " + cc);
            }
        }

        String answer = v.getOrDefault("correct_answer", "").toUpperCase(Locale.ROOT);
        if (answer.isEmpty()) issues.error(row, code, "correct_answer", "Zorunlu alan boş: correct_answer");
        else if (!answer.matches("^[A-E]$")) issues.error(row, code, "correct_answer", "correct_answer A–E arasında tek harf olmalı: " + answer);
        else if (answer.charAt(0) - 'A' >= choiceCount) issues.error(row, code, "correct_answer", "Doğru cevap şık sayısının dışında: " + answer);

        String solutionUrl = optional(v, "solution_url", 500, row, code, issues);
        if (solutionUrl != null && !solutionUrl.matches("^https?://\\S+$")) {
            issues.error(row, code, "solution_url", "solution_url http:// veya https:// ile başlamalı.");
        }

        boolean active = true;
        String a = v.getOrDefault("active", "").toLowerCase(Locale.ROOT);
        if (!a.isEmpty()) {
            switch (a) {
                case "true", "1", "evet", "yes" -> active = true;
                case "false", "0", "hayır", "hayir", "no" -> active = false;
                default -> issues.error(row, code, "active", "active true veya false olmalı: " + a);
            }
        }

        if (issues.errorCount > before) return null;
        return new Candidate(row, code, bank, examType, subject, topic, year, source, image, solutionImage, answer,
                choiceCount, solutionUrl, active);
    }

    private static String required(Map<String, String> v, String field, int max, int row, String code, Issues issues) {
        String s = v.getOrDefault(field, "");
        if (s.isEmpty()) issues.error(row, code, field, "Zorunlu alan boş: " + field);
        else if (s.length() > max) issues.error(row, code, field, field + " en fazla " + max + " karakter olabilir.");
        return s;
    }

    private static String optional(Map<String, String> v, String field, int max, int row, String code, Issues issues) {
        String s = v.getOrDefault(field, "");
        if (s.isEmpty()) return null;
        if (s.length() > max) issues.error(row, code, field, field + " en fazla " + max + " karakter olabilir.");
        return s;
    }

    // ------------------------------------------------------------------ plan

    private Map<String, Question> loadExisting(List<Candidate> candidates) {
        Map<String, Question> existing = new HashMap<>();
        List<String> codes = candidates.stream().map(Candidate::code).toList();
        for (int i = 0; i < codes.size(); i += 1000) {
            questions.findByCodeIn(codes.subList(i, Math.min(i + 1000, codes.size())))
                    .forEach(q -> existing.put(q.getCode(), q));
        }
        return existing;
    }

    /** Eklenecek/güncellenecek/atlanacakları belirler; var olan varlıkları yerinde günceller (UPSERT). */
    private Plan plan(List<Candidate> candidates, Map<String, Question> existing, ImportMode mode, Issues issues) {
        List<Question> inserts = new ArrayList<>();
        int updated = 0, skipped = 0;
        for (Candidate c : candidates) {
            Question q = existing.get(c.code());
            if (q == null) {
                inserts.add(toEntity(c));
            } else if (mode == ImportMode.INSERT_ONLY) {
                skipped++;
            } else {
                Map<String, String> changes = diff(q, c);
                if (changes.isEmpty()) {
                    skipped++;
                } else {
                    if (changes.containsKey("correct_answer")) {
                        issues.warn(c.row(), c.code(), "correct_answer", "Doğru cevap değişti: " + changes.get("correct_answer")
                                + " (geçmiş sınav sonuçları etkilenmez).");
                    }
                    apply(q, c);
                    updated++;
                }
            }
        }
        return new Plan(inserts, updated, skipped);
    }

    private static Map<String, String> diff(Question q, Candidate c) {
        Map<String, String> m = new LinkedHashMap<>();
        if (!Objects.equals(q.getCorrectAnswer(), c.correctAnswer())) m.put("correct_answer", q.getCorrectAnswer() + " → " + c.correctAnswer());
        if (q.getExamType() != c.examType()) m.put("exam_type", "");
        if (!Objects.equals(q.getSubject(), c.subject())) m.put("subject", "");
        if (!Objects.equals(q.getTopic(), c.topic())) m.put("topic", "");
        if (!Objects.equals(q.getYear(), c.year())) m.put("year", "");
        if (!Objects.equals(q.getSource(), c.source())) m.put("source", "");
        if (!Objects.equals(q.getImage(), c.image())) m.put("image", "");
        if (q.getChoiceCount() != c.choiceCount()) m.put("choice_count", "");
        if (!Objects.equals(q.getSolutionUrl(), c.solutionUrl())) m.put("solution_url", "");
        if (q.getBank() != c.bank()) m.put("bank", "");
        if (!Objects.equals(q.getSolutionImage(), c.solutionImage())) m.put("solution_image", "");
        if (q.isActive() != c.active()) m.put("active", "");
        return m;
    }

    private static void apply(Question q, Candidate c) {
        q.setExamType(c.examType());
        q.setSubject(c.subject());
        q.setTopic(c.topic());
        q.setYear(c.year());
        q.setSource(c.source());
        q.setImage(c.image());
        q.setSolutionImage(c.solutionImage());
        q.setBank(c.bank());
        q.setCorrectAnswer(c.correctAnswer());
        q.setChoiceCount(c.choiceCount());
        q.setSolutionUrl(c.solutionUrl());
        q.setActive(c.active());
        q.setUpdatedAt(Instant.now());
    }

    private static Question toEntity(Candidate c) {
        Question q = new Question();
        q.setCode(c.code());
        apply(q, c);
        return q;
    }

    private static ImportReport report(boolean dryRun, ImportMode mode, boolean applied, int totalRows, Plan plan,
                                       Issues issues) {
        return new ImportReport(dryRun, mode, applied, totalRows, plan.inserts().size(), plan.updated(), plan.skipped(),
                issues.errorCount, issues.warningCount, issues.errors, issues.warnings);
    }
}
