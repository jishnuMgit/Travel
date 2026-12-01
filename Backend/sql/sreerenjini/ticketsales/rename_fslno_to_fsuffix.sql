-- Ticket Sales: the Sl. No. of the ticket (the box beside Ticket No.) is fsuffix varchar(2) in ALL the ticket tables, and fslno is the
-- LINE number (customer line / attached file) in the tables that have lines:
--
--   dbo.tblticketsales      fslno  -> fsuffix varchar(2)
--   dbo.tblticketsalescnj   fslno  -> fsuffix varchar(2)
--   dbo.tblticketsalesb     fslno  -> fsuffix varchar(2),  flineno -> fslno (smallint: the customer line 1, 2, 3 ...)
--   dbo.tblticketsalescattach fslno -> fsuffix varchar(2), flineno -> fslno (smallint: the file line 1, 2, 3 ...)
--   dbo.tblticketsalessattach fslno -> fsuffix varchar(2), flineno -> fslno (smallint: the file line 1, 2, 3 ...)
--
-- The primary keys follow the renamed columns. Run it once, then run the five sp_pageticketsales*.sql files (the procedures use the new
-- names). Safe to run again (a table that has fsuffix already is skipped).

DO $$
DECLARE
    t text;
BEGIN
    FOREACH t IN ARRAY ARRAY['tblticketsales', 'tblticketsalescnj', 'tblticketsalesb', 'tblticketsalescattach', 'tblticketsalessattach'] LOOP
        IF EXISTS (SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'dbo' AND table_name = t AND column_name = 'fsuffix') THEN
            CONTINUE;
        END IF;

        EXECUTE format('ALTER TABLE dbo.%I RENAME COLUMN fslno TO fsuffix', t);
        EXECUTE format('ALTER TABLE dbo.%I ALTER COLUMN fsuffix TYPE varchar(2) USING fsuffix::text', t);

        -- the tables with lines: flineno (the line) takes the name fslno
        IF EXISTS (SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'dbo' AND table_name = t AND column_name = 'flineno') THEN
            EXECUTE format('ALTER TABLE dbo.%I RENAME COLUMN flineno TO fslno', t);
        END IF;
    END LOOP;
END $$;
