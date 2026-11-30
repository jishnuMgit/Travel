-- User Audit (Security > User Audit, copied from the STOCK project) - dbo.filluserlogin
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.filluserlogin(p_strcoid character varying)
 RETURNS TABLE(fuserid character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN

    RETURN QUERY
        SELECT
            t.fuserid
        FROM dbo.tbluserlogin t
        WHERE t.fcoid = p_strcoid
        ORDER BY t.fuserid;

END;
$function$;
