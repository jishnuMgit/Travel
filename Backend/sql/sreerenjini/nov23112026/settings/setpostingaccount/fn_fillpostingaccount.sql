-- Set Posting Account - dbo.fillpostingaccount (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.fillpostingaccount(p_pstrcoid character varying)
 RETURNS TABLE(faccountid character varying, faccountname character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN

    RETURN QUERY
        SELECT
            a.faccountid,
            a.faccountname
        FROM dbo.tblaccount a
        WHERE a.fcoid = p_pstrcoid
          AND a.fgcs = 'G'
          AND a.fgph = 'H'
        ORDER BY a.faccountid;

END;
$function$;
