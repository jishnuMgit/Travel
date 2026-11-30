-- Finance > Setup > Customer - dbo.getcustomerlist (the Customer list) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getcustomerlist()
 RETURNS TABLE(fcsaccountid character varying, fcsaccountname character varying, fcs character varying, fbrid character varying, fhavedivision boolean, fgaccountid character varying, fgaccountname character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        a.fcsaccountid,
        a.fcsaccountname,
        a.fcs,
        a.fbrid,
        a.fhavedivision,
        b.faccountid AS fgaccountid,
        b.faccountname AS fgaccountname
    FROM dbo.tblaccountcs a
    LEFT JOIN dbo.tblaccount b
        ON a.fgaccountid = b.faccountid
    LEFT JOIN dbo.tblcoasetting c
        ON b.faccountid = c.fgaccountid
    WHERE a.fcs = 'C';
END;
$function$;
