-- Finance > Setup > Customer - dbo.getstaffs (the Staff list) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getstaffs(p_strcoid character varying)
 RETURNS TABLE(fstaffid character varying, fstaffname character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        s.fstaffid,
        s.fstaffname
    FROM dbo.tblstaff s
    WHERE s.fcoid = p_strcoid
    ORDER BY s.fstaffid;
END;
$function$;
