package com.hedefyks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.hedefyks.importer.ImportMode;
import com.hedefyks.importer.QuestionImportService;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

/** V102 closes writes to the isolated bank. MebiMainBankTransferTest covers the historical transfer. */
class MebiPractice2PilotTest extends TestBase {
    @Autowired QuestionImportService importer;

    @Test void directPracticeTwoPageLoadForwardsToReact() throws Exception {
        mvc.perform(get("/pratik-2")).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
    }

    @Test void retiredMebiBankImportFailsValidationWithoutChangingQuestions() {
        var existing = question("ME-CLOSED", "Fizik", "A");
        byte[] csv = """
                code,bank,exam_type,subject,topic,year,source,image,correct_answer
                ME-CLOSED,MEBI_PRACTICE_2,TYT,Fizik,Hareket,2025,Test,tyt/fizik/demo.webp,B
                ME-NEW,MEBI_PRACTICE_2,TYT,Fizik,Hareket,2025,Test,tyt/fizik/demo.webp,B
                """.getBytes(StandardCharsets.UTF_8);
        var result = importer.run(csv, "retired-bank.csv", ImportMode.INSERT_ONLY, false);
        assertThat(result.applied()).isFalse();
        assertThat(result.errors()).extracting(issue -> issue.field()).containsExactly("bank", "bank");
        assertThat(questions.findById(existing.getId()).orElseThrow().getCorrectAnswer()).isEqualTo("A");
        assertThat(questions.findByCode("ME-NEW")).isEmpty();
    }
}
