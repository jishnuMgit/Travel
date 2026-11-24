-- Administration (copied from the STOCK project) - Document: dbo.sp_pagedocument
-- Safe to run again.

CREATE OR REPLACE PROCEDURE dbo.sp_pagedocument(IN p_strmode character varying, IN p_pstrcoid character varying, IN p_strmoduleid character varying, IN p_strdoctype character varying DEFAULT NULL::character varying, IN p_strdocname character varying DEFAULT NULL::character varying, IN p_blntobepost boolean DEFAULT false, IN p_intposition smallint DEFAULT 0, IN p_stroriginal_doctype character varying DEFAULT NULL::character varying, IN p_pstruserid character varying DEFAULT NULL::character varying, IN p_dtpserverdate timestamp without time zone DEFAULT NULL::timestamp without time zone, INOUT p_result_cursor refcursor DEFAULT 'cur_document'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
declare
    v_original varchar(5);
begin

    if p_strmode = 'G' then

        open p_result_cursor for
            select
                d.fmoduleid,
                d.fdoctype,
                d.fdocname,
                d.fpositionno,
                d.ftobepost
            from dbo.tbldocument d
            where d.fcoid = p_pstrcoid
              and d.fmoduleid = p_strmoduleid
            order by d.fpositionno, d.fdoctype;

    elsif p_strmode = 'S' then

        insert into dbo.tbldocument
            (fcoid, fmoduleid, fdoctype, fdocname, ftobepost, fpositionno,
             fcuserid, fcuserdate)
        values
            (p_pstrcoid, p_strmoduleid, p_strdoctype, p_strdocname,
             coalesce(p_blntobepost, false), coalesce(p_intposition, 0),
             p_pstruserid, coalesce(p_dtpserverdate, now()));

    elsif p_strmode = 'M' then

        v_original := coalesce(nullif(p_stroriginal_doctype, ''), p_strdoctype);

        update dbo.tbldocument
        set fmoduleid = p_strmoduleid,
            fdoctype = p_strdoctype,
            fdocname = p_strdocname,
            ftobepost = coalesce(p_blntobepost, false),
            fpositionno = coalesce(p_intposition, 0),
            fmuserid = p_pstruserid,
            fmuserdate = coalesce(p_dtpserverdate, now())
        where fcoid = p_pstrcoid
          and fmoduleid = p_strmoduleid
          and fdoctype = v_original;

    elsif p_strmode = 'D' then

        delete from dbo.tbldocument
        where fcoid = p_pstrcoid
          and fmoduleid = p_strmoduleid
          and fdoctype = p_strdoctype;

    end if;

end;
$procedure$;
