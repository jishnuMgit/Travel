-- dbo.tblticketsalescnj: the primary key has fcnjtktslno (the CNJ Ticket No.), so a ticket (and Sl. No.) can have SEVERAL conjunction rows.
-- Safe to run again.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1
                     FROM pg_constraint c
                     JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
                    WHERE c.conrelid = 'dbo.tblticketsalescnj'::regclass AND c.contype = 'p' AND a.attname = 'fcnjtktslno') THEN
        ALTER TABLE dbo.tblticketsalescnj DROP CONSTRAINT pk_tblticketsalescnj;
        ALTER TABLE dbo.tblticketsalescnj
            ADD CONSTRAINT pk_tblticketsalescnj PRIMARY KEY (fcoid, fyear, fbrid, ftickettypeid, ftktslno, fsuffix, frevno, fcnjtktslno);
    END IF;
END $$;
