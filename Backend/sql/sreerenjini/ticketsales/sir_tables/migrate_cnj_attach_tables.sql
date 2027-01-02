-- The conjunction table and the two attach tables follow the tech lead's ticket tables:
--   the Sl. No. of the ticket is  fslno (smallint)     (it was fsuffix varchar(2))
--   the line of a file (attach)   is  flineno (smallint) (it was fslno)
-- Run the whole file in one go. Run it once: a second run stops with "column fsuffix does not exist" and changes nothing.
--   tblticketsalescnj      key: fcoid, fyear, fbrid, ftickettypeid, ftktslno, fslno, frevno, fcnjtktslno
--   tblticketsalescattach  key: fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno, flineno
--   tblticketsalessattach  key: fcoid, fyear, fbrid, ftkttypeid, ftktslno, fslno, flineno

BEGIN;

-- the primary key of a table is dropped and made again (its columns change)
CREATE OR REPLACE FUNCTION pg_temp.drop_pk(p_table regclass) RETURNS text LANGUAGE plpgsql AS $$
DECLARE v_name text;
BEGIN
    SELECT conname INTO v_name FROM pg_constraint WHERE conrelid = p_table AND contype = 'p';
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', p_table, v_name);
    RETURN v_name;
END $$;

-- ---- conjunction
SELECT pg_temp.drop_pk('dbo.tblticketsalescnj');
ALTER TABLE dbo.tblticketsalescnj ALTER COLUMN fsuffix TYPE smallint USING fsuffix::smallint;
ALTER TABLE dbo.tblticketsalescnj RENAME COLUMN fsuffix TO fslno;
ALTER TABLE dbo.tblticketsalescnj
    ADD CONSTRAINT pk_tblticketsalescnj PRIMARY KEY (fcoid, fyear, fbrid, ftickettypeid, ftktslno, fslno, frevno, fcnjtktslno);

-- ---- customer attach
SELECT pg_temp.drop_pk('dbo.tblticketsalescattach');
ALTER TABLE dbo.tblticketsalescattach RENAME COLUMN fslno TO flineno;
ALTER TABLE dbo.tblticketsalescattach ALTER COLUMN fsuffix TYPE smallint USING fsuffix::smallint;
ALTER TABLE dbo.tblticketsalescattach RENAME COLUMN fsuffix TO fslno;
ALTER TABLE dbo.tblticketsalescattach
    ADD CONSTRAINT pk_tblticketsalescattach PRIMARY KEY (fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno, flineno);

-- ---- supplier attach
SELECT pg_temp.drop_pk('dbo.tblticketsalessattach');
ALTER TABLE dbo.tblticketsalessattach RENAME COLUMN fslno TO flineno;
ALTER TABLE dbo.tblticketsalessattach ALTER COLUMN fsuffix TYPE smallint USING fsuffix::smallint;
ALTER TABLE dbo.tblticketsalessattach RENAME COLUMN fsuffix TO fslno;
ALTER TABLE dbo.tblticketsalessattach
    ADD CONSTRAINT pk_tblticketsalessattach PRIMARY KEY (fcoid, fyear, fbrid, ftkttypeid, ftktslno, fslno, flineno);

COMMIT;
