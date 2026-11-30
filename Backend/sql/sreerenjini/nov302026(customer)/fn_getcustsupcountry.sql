-- Finance > Setup > Customer - dbo.getcustsupcountry (the Country list) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getcustsupcountry(p_strcoid character varying)
 RETURNS TABLE(fcountryname character varying, fcountryname_a character varying, fcountryid character varying, fpositionno smallint)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        c.fcountryname,
        c.fcountryname_a,
        c.fcountryid,
        c.fpositionno
    FROM dbo.tblcustsupcountry c
    WHERE c.fcoid = p_strcoid
    ORDER BY c.fpositionno;
END;
$function$;
