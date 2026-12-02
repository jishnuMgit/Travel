-- Finance > Setup > Customer - dbo.getaccountidfromvatno (the account that has a VAT No.) (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getaccountidfromvatno(gstrcoid character varying, strvatno character varying)
 RETURNS character varying
 LANGUAGE plpgsql
AS $function$
DECLARE
    intresult VARCHAR(100);
BEGIN
    SELECT fCSAccountID
    INTO intresult
    FROM dbo.tblAccountcs
    WHERE fCoID = gstrcoid
      AND fVATNo = strvatno;

    RETURN intresult;
END;
$function$;
