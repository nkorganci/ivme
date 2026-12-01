-- Dedicated synthetic accounts for DevLoginController in the writable fixture.
DO $$
BEGIN
  IF current_user <> 'dev_ivme' OR
     (current_database() <> 'ivme_local' AND current_database() NOT LIKE 'loading_ivme_%') THEN
    RAISE EXCEPTION 'Requires the local fixture role and database';
  END IF;
  INSERT INTO users(username, email, password_hash, role, approved)
  SELECT alias,
         CASE WHEN EXISTS (SELECT 1 FROM pg_constraint
                           WHERE conrelid = 'users'::regclass AND conname = 'ck_users_shared_role_email')
              THEN 'nkorganci@gmail.com' ELSE alias||'@example.invalid' END,
         '!', role, true
  FROM (VALUES ('ADMIN','admin'),('USER','student'),('TEACHER','teacher'),
               ('PARENT','parent'),('OPERATOR','ivmeoperator')) AS demo(role,alias)
  WHERE NOT EXISTS (SELECT 1 FROM users WHERE lower(username)=alias);

  UPDATE users SET site_manager=true
  WHERE lower(username)='admin' AND role='ADMIN' AND password_hash='!' AND NOT site_manager;
END $$;
