package com.hedefyks.mockexam;

import com.hedefyks.common.RecordWriteMetrics;
import com.hedefyks.user.AppUserDetails;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Deneme Analizi: oturum sahibinin kendi deneme sonuçları. */
@RestController
@RequestMapping("/api/mock-exams")
public class MockExamController {
    private final MockExamService service;
    private final RecordWriteMetrics writeMetrics;

    public MockExamController(MockExamService service, RecordWriteMetrics writeMetrics) {
        this.service = service;
        this.writeMetrics = writeMetrics;
    }

    @GetMapping
    public Map<String, Object> all(@AuthenticationPrincipal AppUserDetails me) {
        return service.all(me.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@AuthenticationPrincipal AppUserDetails me, @RequestBody MockExamService.Exam exam) {
        return writeMetrics.measure("mock_exam", () -> service.create(me.id(), exam));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@AuthenticationPrincipal AppUserDetails me, @PathVariable long id, @RequestBody MockExamService.Exam exam) {
        return writeMetrics.measure("mock_exam", () -> service.update(me.id(), id, exam));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUserDetails me, @PathVariable long id) {
        writeMetrics.measure("mock_exam", () -> {
            service.delete(me.id(), id);
            return null;
        });
    }
}
