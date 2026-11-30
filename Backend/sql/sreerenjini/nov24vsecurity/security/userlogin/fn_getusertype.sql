-- User Login (Security > User Login, copied from the STOCK project) - type of a user (AU / RU)
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.getusertype(pstrcoid character varying, pstruserid character varying)
 RETURNS character varying
 LANGUAGE plpgsql
AS $function$
DECLARE
    strResult VARCHAR(2);
BEGIN
    strResult := 'RU';

    SELECT COALESCE(fUserType, 'RU')
    INTO strResult
    FROM dbo.tblUserLogin
    WHERE fCoID = pstrCoID
      AND fUserID = pstrUserID;

    RETURN strResult;
END;
$function$;
