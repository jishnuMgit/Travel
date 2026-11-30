-- Finance > Setup > Customer: the four References Ref. 1 - Ref. 4 of a customer, as CHECK BOXES (yes / no) in the columns frefno1 - frefno4
-- (a ticked box = that reference is added for the customer). Every customer has them off (false) until they are ticked.
-- Safe to run again. It also replaces the columns of the earlier versions of this file (fref1 - fref4 as check boxes or as text, and
-- frefno1 - frefno4 as text): their values are not kept.

DO $$
DECLARE
    v_col text;
BEGIN
    -- the earlier versions
    FOREACH v_col IN ARRAY ARRAY['fref1','fref2','fref3','fref4'] LOOP
        EXECUTE format('ALTER TABLE dbo.tblaccountcs DROP COLUMN IF EXISTS %I', v_col);
    END LOOP;

    -- frefno1 - frefno4 as text (the previous version): replaced by yes / no
    FOREACH v_col IN ARRAY ARRAY['frefno1','frefno2','frefno3','frefno4'] LOOP
        IF EXISTS (SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'dbo' AND table_name = 'tblaccountcs' AND column_name = v_col AND data_type <> 'boolean') THEN
            EXECUTE format('ALTER TABLE dbo.tblaccountcs DROP COLUMN %I', v_col);
        END IF;
    END LOOP;
END
$$;

ALTER TABLE dbo.tblaccountcs ADD COLUMN IF NOT EXISTS frefno1 boolean NOT NULL DEFAULT false;
ALTER TABLE dbo.tblaccountcs ADD COLUMN IF NOT EXISTS frefno2 boolean NOT NULL DEFAULT false;
ALTER TABLE dbo.tblaccountcs ADD COLUMN IF NOT EXISTS frefno3 boolean NOT NULL DEFAULT false;
ALTER TABLE dbo.tblaccountcs ADD COLUMN IF NOT EXISTS frefno4 boolean NOT NULL DEFAULT false;
