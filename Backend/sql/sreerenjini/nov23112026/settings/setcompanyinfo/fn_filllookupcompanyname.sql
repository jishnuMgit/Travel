-- Set Company Info - dbo.filllookupcompanyname (the company list) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.filllookupcompanyname(p_pstrcoid character varying)
 RETURNS TABLE(fcoid character varying, fconame character varying)
 LANGUAGE plpgsql
AS $function$
  BEGIN
      RETURN QUERY
          SELECT t.fcoid, t.fconame
          FROM dbo.tblcompany t
          WHERE t.fcostatus = 'A'
            AND t.fcoid = p_pstrcoid
          ORDER BY t.fpositionno;
  END;
  
$function$;
