-- Set Default Branch - dbo.fillbranchofuser (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.fillbranchofuser(p_strcoid character varying, p_struserid character varying)
 RETURNS TABLE(fbrname character varying, fbrid character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN

    RETURN QUERY
        SELECT
            b.fbrname,
            b.fbrid
        FROM dbo.tblbranch b
        WHERE b.fcoid = p_strcoid
          AND dbo.userbranches(p_strcoid, p_struserid, b.fbrid)
        ORDER BY b.fpositionno, b.fbrid;

END;
$function$;
