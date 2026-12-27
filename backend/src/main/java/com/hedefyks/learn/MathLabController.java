package com.hedefyks.learn;

import com.fasterxml.jackson.databind.JsonNode;
import com.hedefyks.common.RecordWriteMetrics;
import com.hedefyks.user.AppUserDetails;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Matematik Laboratuvarı: öğrencinin konu konu çalışma kaydı. */
@RestController
@RequestMapping("/api/math-lab/progress")
public class MathLabController {
    public record ProgressBody(JsonNode state, Long revision, Long expectedUserId) {}

    private final MathLabService service;
    private final RecordWriteMetrics writeMetrics;

    public MathLabController(MathLabService service, RecordWriteMetrics writeMetrics) {
        this.service = service;
        this.writeMetrics = writeMetrics;
    }

    @GetMapping
    public Map<String, Object> all(@AuthenticationPrincipal AppUserDetails me, @RequestParam(required = false) Long expectedUserId) {
        LearnController.requireOwner(me, expectedUserId);
        return service.all(me.id());
    }

    @PutMapping("/{topicId}")
    public Map<String, Object> save(@AuthenticationPrincipal AppUserDetails me, @PathVariable String topicId, @RequestBody ProgressBody body) {
        LearnController.requireOwner(me, body.expectedUserId());
        return writeMetrics.measure("math_lab_progress", () -> service.save(me.id(), topicId, body.state(), body.revision()));
    }
}
