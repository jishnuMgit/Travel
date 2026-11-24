-- Login of a restricted user: does the user have access to the selected company? (called by the login, AuthController)
-- Safe to run again.
--
-- Travel difference from STOCK: STOCK's dbo.hascoright reads the old table tbluserpermissioncobranch. Travel has no such table:
-- the company / branches of a user are kept in dbo.tbluserpermissionbranch, the table the User Permission - Branch screen
-- saves to, so a user given a company there can log in to it.

CREATE OR REPLACE FUNCTION dbo.hascoright(p_gstrcoid character varying, p_gstruserid character varying)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
    v_intresult INTEGER;
BEGIN

    SELECT COALESCE(COUNT(fcoid), 0)
    INTO v_intresult
    FROM dbo.tbluserpermissionbranch
    WHERE fcoid = p_gstrcoid
      AND fuserid = p_gstruserid;

    RETURN v_intresult;

END;
$function$;
