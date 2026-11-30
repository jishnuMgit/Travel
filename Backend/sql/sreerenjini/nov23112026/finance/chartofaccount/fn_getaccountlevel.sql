-- Finance > Setup > Chart Of Account - dbo.getaccountlevel (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getaccountlevel(gstrcoid character varying, straccountid character varying)
 RETURNS smallint
 LANGUAGE plpgsql
AS $function$
DECLARE
    intResult smallint;
BEGIN
    SELECT fAccountLevel INTO intResult FROM dbo.tblAccount
     WHERE fCoID = gstrCoID AND fAccountID = strAccountID;
    RETURN intResult;
END;
$function$;
