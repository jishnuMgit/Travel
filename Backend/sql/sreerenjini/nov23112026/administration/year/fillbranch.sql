-- Administration (copied from the STOCK project) - Year: the branch list, dbo.fillbranch
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.fillbranch(p_strcoid character varying)
 RETURNS TABLE(fbrid character varying, fbrname character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN

    RETURN QUERY
        SELECT
            t.fbrid,
            t.fbrname
        FROM dbo.tblbranch t
        WHERE t.fcoid = p_strcoid
        ORDER BY t.fbrname;

END;
$function$;
