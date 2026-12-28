-- The application reads only the published label run (learning_catalog.current_run).
-- Every publication copies all items, assignments and categories into a new run, so
-- older copies added hundreds of MB each time. Keep the rows of the published run
-- only. The runs and source_audits rows stay as the publication history.
-- Publication scripts call this function again after they switch the current run.
CREATE OR REPLACE FUNCTION learning_catalog.keep_current_copy() RETURNS void
LANGUAGE plpgsql AS $function$
DECLARE
  keep text;
  target text;
  columns text;
BEGIN
  PERFORM pg_advisory_xact_lock(738452019);
  SELECT run_key INTO keep FROM learning_catalog.current_run WHERE singleton FOR UPDATE;
  IF keep IS NULL OR NOT (
       EXISTS (SELECT 1 FROM learning_catalog.items WHERE run_key <> keep)
       OR EXISTS (SELECT 1 FROM learning_catalog.categories WHERE run_key <> keep)) THEN
    RETURN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM learning_catalog.items WHERE run_key = keep) THEN
    RAISE WARNING 'Published label run % has no items; older copies are kept', keep;
    RETURN;
  END IF;

  LOCK TABLE learning_catalog.categories, learning_catalog.items, learning_catalog.assignments;
  FOREACH target IN ARRAY ARRAY['categories', 'items', 'assignments'] LOOP
    SELECT string_agg(quote_ident(attname), ',' ORDER BY attnum) INTO columns FROM pg_attribute
     WHERE attrelid = format('learning_catalog.%I', target)::regclass
       AND attnum > 0 AND NOT attisdropped AND attgenerated = '';
    EXECUTE format('CREATE TEMP TABLE %I ON COMMIT DROP AS SELECT %s FROM learning_catalog.%I WHERE run_key = %L',
                   'kept_' || target, columns, target, keep);
  END LOOP;
  -- TRUNCATE returns the disk space at commit; DELETE would leave it inside the files.
  TRUNCATE learning_catalog.assignments, learning_catalog.items, learning_catalog.categories;
  FOREACH target IN ARRAY ARRAY['categories', 'items', 'assignments'] LOOP
    SELECT string_agg(quote_ident(attname), ',' ORDER BY attnum) INTO columns FROM pg_attribute
     WHERE attrelid = format('learning_catalog.%I', target)::regclass
       AND attnum > 0 AND NOT attisdropped AND attgenerated = '';
    EXECUTE format('INSERT INTO learning_catalog.%I (%s) SELECT %s FROM %I',
                   target, columns, columns, 'kept_' || target);
    EXECUTE format('DROP TABLE %I', 'kept_' || target);
    EXECUTE format('ANALYZE learning_catalog.%I', target);
  END LOOP;
END $function$;

SELECT learning_catalog.keep_current_copy();
