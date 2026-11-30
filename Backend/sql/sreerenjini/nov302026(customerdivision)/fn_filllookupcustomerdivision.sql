-- Finance > Setup > Customer Division - dbo.filllookupcustomerdivision (the customers that have divisions) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.filllookupcustomerdivision(p_pstrcoid character varying)
 RETURNS TABLE(fcsaccountid character varying, fcsaccountname character varying)
 LANGUAGE plpgsql
 STABLE
AS $function$
BEGIN
    RETURN QUERY
    SELECT a.fcsaccountid,
           a.fcsaccountname
      FROM dbo.tblaccountcs AS a
     WHERE a.fcoid = p_pstrcoid
       AND a.fcs = 'C'
       AND a.fhavedivision = TRUE
     ORDER BY a.fcsaccountname;
END;
$function$;
