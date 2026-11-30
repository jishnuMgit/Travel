-- Finance > Setup > Chart Of Account - dbo.getaccounttypeid (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getaccounttypeid(p_gstrcoid character varying, p_straccountid character varying)
 RETURNS character varying
 LANGUAGE plpgsql
AS $function$

DECLARE
    v_strresult VARCHAR(1);
BEGIN

    SELECT fAccountTypeID
    INTO v_strresult
    FROM dbo.tblAccount
    WHERE fCoID = p_gstrcoid
      AND fAccountID = p_straccountid;

    RETURN v_strresult;

END;
$function$;
