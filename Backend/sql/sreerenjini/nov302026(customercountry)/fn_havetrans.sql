-- Finance > Setup > Customer/Supplier Country - dbo.havetrans (are there transactions for a setup record?) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.havetrans(strcoid character varying, strsearchkey character varying, strsearchvalue character varying)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
    intcount INTEGER := 0;
    strtblname VARCHAR(50);
    strfldname VARCHAR(50);
    strsql TEXT;
    result_count INTEGER;
BEGIN

    -- Check both financial and stock setup deletion tables
    FOR strtblname, strfldname IN
        SELECT TRIM(LOWER(ftblname)), TRIM(LOWER(ffldname))
        FROM dbo.tblfinsetupdeletion
        WHERE fcoid = strcoid
          AND fsearchkey = strsearchkey
          AND ftblname IS NOT NULL
          AND ffldname IS NOT NULL

        UNION ALL

        SELECT TRIM(LOWER(ftblname)), TRIM(LOWER(ffldname))
        FROM dbo.tblstocksetupdeletion
        WHERE fcoid = strcoid
          AND fsearchkey = strsearchkey
          AND ftblname IS NOT NULL
          AND ffldname IS NOT NULL
    LOOP

        strsql := format(
            'SELECT COUNT(*)
             FROM dbo.%I
             WHERE fcoid = $1
               AND %I = $2',
            strtblname,
            strfldname
        );

        EXECUTE strsql
        INTO result_count
        USING strcoid, strsearchvalue;

        IF result_count > 0 THEN
            intcount := 1;
            EXIT;
        END IF;

    END LOOP;

    RETURN intcount;

END;
$function$;
