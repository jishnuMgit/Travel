-- Finance > Setup > Customer - dbo.fillparentaccountreceivables (the GL. Account list of the Customer screen: the parent accounts of type A/R) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.fillparentaccountreceivables()
 RETURNS TABLE(faccountid character varying, faccountname character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        a.faccountid,
        a.faccountname
    FROM dbo.tblaccount a
    LEFT JOIN dbo.tblcoasetting c
        ON a.faccountid = c.fgaccountid
    WHERE c.fgph = 'P'
      AND c.ftype = 'A/R';
END;
$function$;
