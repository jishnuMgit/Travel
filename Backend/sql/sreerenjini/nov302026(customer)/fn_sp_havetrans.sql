-- Finance > Setup > Customer - dbo.sp_havetrans (are there transactions for a customer?) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.sp_havetrans(strcoid character varying, strsearchkey character varying, strsearchvalue character varying)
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

    FOR strtblname, strfldname IN
        SELECT
            TRIM(LOWER(ftblName)),
            TRIM(LOWER(ffldName))
        FROM dbo.tblstocksetupdeletion
        WHERE fCoID = strcoid
          AND fSearchKey = strsearchkey
    LOOP

        strsql := format(
            'SELECT COUNT(%I)
             FROM dbo.%I
             WHERE fCoID = $1
               AND %I = $2',
            strfldname,
            strtblname,
            strfldname
        );

        EXECUTE strsql
        INTO result_count
        USING strcoid, strsearchvalue;

        intcount := result_count;

        IF intcount > 0 THEN
            intcount := 1;
            EXIT;
        END IF;

    END LOOP;

    RETURN intcount;

END;
$function$;
