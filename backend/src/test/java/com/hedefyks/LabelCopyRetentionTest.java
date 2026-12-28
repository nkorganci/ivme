package com.hedefyks;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.transaction.annotation.Transactional;

/** Only the published label copy keeps its rows; the publication records stay. */
@Transactional
class LabelCopyRetentionTest extends TestBase {

    @Test
    void keepsOnlyThePublishedCopy() {
        for (String run : new String[] {"copy-old", "copy-current"}) {
            jdbc.update("INSERT INTO learning_catalog.runs(run_key,method,summary) VALUES (?,'TEST','{}')", run);
            jdbc.update("INSERT INTO learning_catalog.categories VALUES (?,'c1','{}'::jsonb)", run);
            jdbc.update("INSERT INTO learning_catalog.items(run_key,item_key,kind,exam,subject_id,student_visible,data,"
                    + "category_ids,subject_ids,exam_ids) VALUES (?,'question:T1','QUESTION','TYT','matematik',true,"
                    + "'{\"sourceUpdatedAt\":\"1\"}'::jsonb,'{c1}','{matematik}','{TYT}')", run);
            jdbc.update("INSERT INTO learning_catalog.assignments VALUES (?,'question:T1','c1','PRIMARY')", run);
        }
        jdbc.update("INSERT INTO learning_catalog.current_run VALUES (true,'copy-current') "
                + "ON CONFLICT(singleton) DO UPDATE SET run_key=excluded.run_key");
        String publishedItem = "SELECT to_jsonb(i)::text FROM learning_catalog.items i WHERE run_key='copy-current'";
        var before = jdbc.queryForObject(publishedItem, String.class);

        jdbc.execute("SELECT learning_catalog.keep_current_copy()");

        for (String table : new String[] {"categories", "items", "assignments"})
            assertThat(jdbc.queryForList("SELECT DISTINCT run_key FROM learning_catalog." + table, String.class))
                    .containsExactly("copy-current");
        assertThat(jdbc.queryForObject(publishedItem, String.class)).isEqualTo(before);
        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM learning_catalog.runs WHERE run_key IN ('copy-old','copy-current')", Integer.class))
                .isEqualTo(2);
    }
}
