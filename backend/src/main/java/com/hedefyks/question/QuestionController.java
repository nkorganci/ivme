package com.hedefyks.question;

import com.hedefyks.common.ApiException;
import com.hedefyks.common.PageResponse;
import com.hedefyks.common.RecordWriteMetrics;
import com.hedefyks.question.AttemptDtos.AttemptRequest;
import com.hedefyks.question.AttemptDtos.PracticeState;
import com.hedefyks.question.QuestionDtos.FilterRow;
import com.hedefyks.question.QuestionDtos.QuestionDetail;
import com.hedefyks.question.QuestionDtos.QuestionListItem;
import com.hedefyks.storage.ImageStorage;
import com.hedefyks.user.AppUserDetails;
import com.hedefyks.user.Role;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    private final QuestionService service;
    private final QuestionRepository questions;
    private final ImageStorage images;
    private final QrService qr;
    private final AttemptService attempts;
    private final RecordWriteMetrics writeMetrics;
    private final BoardService boards;
    private final QuestionAvailabilityService availability;
    private final QuestionHelpfulnessService helpfulness;
    private final HintService hints;
    private final com.hedefyks.examtrack.ExamTrackService tracks;

    public QuestionController(QuestionService service, QuestionRepository questions, ImageStorage images, QrService qr,
                              AttemptService attempts, RecordWriteMetrics writeMetrics, BoardService boards, QuestionAvailabilityService availability,
                              QuestionHelpfulnessService helpfulness, HintService hints,
                              com.hedefyks.examtrack.ExamTrackService tracks) {
        this.service = service;
        this.questions = questions;
        this.images = images;
        this.qr = qr;
        this.attempts = attempts;
        this.writeMetrics = writeMetrics;
        this.boards = boards;
        this.availability = availability;
        this.helpfulness = helpfulness;
        this.hints = hints;
        this.tracks = tracks;
    }

    @GetMapping("/filters")
    public List<FilterRow> filters(@RequestParam(required = false) QuestionBank bank,
                                   @RequestParam(required = false) List<QuestionSource> source,
                                   @AuthenticationPrincipal AppUserDetails me) {
        var scoped = tracks.scope(new QuestionFilter(bank, null, null, null, List.of(), "ANY", true, null, null,
                source == null ? List.of() : source), me.id());
        return service.filters(bank, scoped.source());
    }

    @GetMapping("/availability")
    public QuestionAvailabilityService.Availability availability(QuestionFilter filter,
                                                                 @RequestParam(required = false) Integer topicPdfId,
                                                                 @RequestParam(required = false) List<QuestionHistorySelection> history,
                                                                 @RequestParam(defaultValue = "false") boolean practice,
                                                                 @AuthenticationPrincipal AppUserDetails me) {
        var scoped = tracks.scope(filter, me.id());
        // practice=true: Soru Çöz & Pratik havuzu; oturum kurulurken uygulanan kişisel süzgeçle aynı sayıyı verir (TAS-06).
        return availability.count(me.id(), practice ? scoped.forPractice() : scoped, topicPdfId, history);
    }

    @GetMapping("/years")
    public List<Integer> years(QuestionFilter filter, @AuthenticationPrincipal AppUserDetails me) {
        return availability.years(tracks.scope(filter, me.id()));
    }

    @GetMapping("/category-counts")
    public java.util.Map<String,Long> categoryCounts(QuestionFilter filter, @AuthenticationPrincipal AppUserDetails me) {
        return service.categoryCounts(tracks.scope(filter, me.id()));
    }

    @GetMapping("/pool-summary")
    public QuestionAvailabilityService.PoolSummary poolSummary(@AuthenticationPrincipal AppUserDetails me) {
        return availability.summary(me.id(), tracks.scope(new QuestionFilter(null,null,null,null),me.id()));
    }

    @GetMapping
    public PageResponse<QuestionListItem> list(QuestionFilter filter,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "20") int size,
                                               @AuthenticationPrincipal AppUserDetails me) {
        return service.list(tracks.scope(filter, me.id()), page, size, me.id());
    }

    @GetMapping("/{id}")
    public QuestionDetail byId(@PathVariable Long id, @AuthenticationPrincipal AppUserDetails me) {
        return service.detail(id, me.id());
    }

    @GetMapping("/code/{code}")
    public QuestionDetail byCode(@PathVariable String code, @AuthenticationPrincipal AppUserDetails me) {
        return service.detailByCode(code, me.id());
    }

    @GetMapping("/{id}/neighbor")
    public ResponseEntity<QuestionDetail> neighbor(@PathVariable Long id,
                                                   @RequestParam(defaultValue = "next") String direction,
                                                   QuestionFilter filter,
                                                   @AuthenticationPrincipal AppUserDetails me) {
        boolean next = switch (direction) {
            case "next" -> true;
            case "prev" -> false;
            default -> throw ApiException.badRequest("direction yalnız next veya prev olabilir.");
        };
        return service.neighbor(id, next, tracks.scope(filter, me.id()), me.id())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}/practice")
    public PracticeState practice(@PathVariable Long id, @RequestParam(required = false) Long sessionId,
                                  @RequestParam(defaultValue = "false") boolean checkExposure,
                                  @AuthenticationPrincipal AppUserDetails me) {
        return attempts.state(id, me.id(), sessionId, checkExposure);
    }

    @GetMapping("/{id}/hint")
    public ResponseEntity<HintService.PracticeHint> hint(@PathVariable Long id,
                                                         @AuthenticationPrincipal AppUserDetails me) {
        return hints.practiceHint(id, me.id()).map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}/explanation")
    public ResponseEntity<HintService.Explanation> explanation(@PathVariable Long id,
                                                               @AuthenticationPrincipal AppUserDetails me) {
        return hints.practiceExplanation(id, me.id()).map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    public record HelpfulnessVote(Boolean helpful) {}

    @PostMapping("/{id}/helpfulness")
    public QuestionHelpfulnessService.Summary voteHelpfulness(@PathVariable Long id,
            @RequestBody HelpfulnessVote vote, @AuthenticationPrincipal AppUserDetails me) {
        return helpfulness.vote(id, me.id(), vote.helpful());
    }

    @PostMapping("/{id}/practice")
    public PracticeState practiceEvent(@PathVariable Long id, @Valid @RequestBody AttemptRequest req,
                                       @RequestParam(defaultValue = "false") boolean checkExposure,
                                       @AuthenticationPrincipal AppUserDetails me) {
        return writeMetrics.measure("practice_answer", () -> attempts.submit(id, me.id(), req, checkExposure));
    }

    @GetMapping("/{id}/board")
    public BoardService.Board board(@PathVariable Long id, @AuthenticationPrincipal AppUserDetails me) {
        return boards.get(id, me.id());
    }

    @PutMapping("/{id}/board")
    public BoardService.Board saveBoard(@PathVariable Long id, @RequestBody BoardService.SaveBoard req,
                                        @AuthenticationPrincipal AppUserDetails me) {
        return boards.save(id, me.id(), req);
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<Resource> image(@PathVariable Long id) {
        Question q = questions.findById(id).orElseThrow(() -> ApiException.notFound("Soru bulunamadı."));
        Resource resource = images.load(q.getImage());
        MediaType type = MediaTypeFactory.getMediaType(resource).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(type)
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePrivate())
                .body(resource);
    }

    @GetMapping("/{id}/solution-image")
    public ResponseEntity<Resource> solutionImage(@PathVariable Long id,
                                                  @AuthenticationPrincipal AppUserDetails me) {
        Question q = questions.findById(id).orElseThrow(() -> ApiException.notFound("Soru bulunamadı."));
        if (q.getSolutionImage() == null || (me.role() != Role.OPERATOR && !attempts.canSeeSolution(id, me.id()))) {
            throw ApiException.notFound("Bu sorunun çözüm görseli yok.");
        }
        Resource resource = images.load(q.getSolutionImage());
        MediaType type = MediaTypeFactory.getMediaType(resource).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(type)
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePrivate())
                .body(resource);
    }

    @GetMapping("/{id}/qr")
    public ResponseEntity<byte[]> qr(@PathVariable Long id, @RequestParam(defaultValue = "300") int size,
                                     HttpServletRequest request) {
        Question q = questions.findById(id).orElseThrow(() -> ApiException.notFound("Soru bulunamadı."));
        String url = qr.questionUrl(request, q.getCode());
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header("X-Question-Url", url)                       // QR'ın taşıdığı adres (kontrol için)
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePrivate())
                .body(qr.png(url, size));
    }
}
