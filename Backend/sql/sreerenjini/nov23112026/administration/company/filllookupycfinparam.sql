-- Administration (copied from the STOCK project) - Company: Year Closing Method list, dbo.filllookupycfinparam
-- Safe to run again.

CREATE OR REPLACE FUNCTION dbo.filllookupycfinparam(p_pstrcoid character varying)
 RETURNS TABLE(fpid character varying, fpname character varying)
 LANGUAGE plpgsql
AS $function$
begin
    return query
    select
        f.fpid,
        f.fpname
    from dbo.tblfinparam f
    where f.fcoid = p_pstrcoid
      and f.fptype = 'YC'
    order by f.fpid;
end;
$function$;
