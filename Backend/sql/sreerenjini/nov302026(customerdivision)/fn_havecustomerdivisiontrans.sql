-- Finance > Setup > Customer Division - dbo.havecustomerdivisiontrans (do transactions use a division of a customer?) (copied from the STOCK project)
-- Safe to run again.

-- Travel difference from STOCK: STOCK looks in its Finance tables (tblfintrans, tblarap), which Travel does not have yet. Travel looks in
-- the Ticket Sales customer lines, which carry the customer and the division of a sale.
CREATE OR REPLACE FUNCTION dbo.havecustomerdivisiontrans(p_pstrcoid character varying, p_lkpcsaccountid character varying, p_txtdivisionid character varying)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
AS $function$
BEGIN
    RETURN EXISTS (
               SELECT 1
                 FROM dbo.tblticketsalesb b
                WHERE b.fcoid = p_pstrcoid
                  AND b.fcustomerid = p_lkpcsaccountid
                  AND b.fdivid = p_txtdivisionid
           );
END;
$function$;
