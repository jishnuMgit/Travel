-- Set Default Branch - dbo.isnullorempty (copied from the STOCK project; dbo.userbranches calls it for a restricted user)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.isnullorempty(strvalue character varying)
 RETURNS boolean
 LANGUAGE plpgsql
AS $function$
DECLARE
    blnResult boolean := false;
BEGIN
    IF COALESCE(strValue, '') = '' THEN
        blnResult := true;
    END IF;
    RETURN blnResult;
END;
$function$;
