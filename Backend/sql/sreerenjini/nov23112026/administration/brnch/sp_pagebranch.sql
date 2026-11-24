-- Administration (copied from the STOCK project) - Branch: dbo.sp_pagebranch
-- Safe to run again.

CREATE OR REPLACE PROCEDURE dbo.sp_pagebranch(IN p_strmode character varying, IN p_pstrcoid character varying, IN p_strbrid character varying DEFAULT NULL::character varying, IN p_strbrname character varying DEFAULT NULL::character varying, IN p_intpositionno smallint DEFAULT NULL::smallint, IN p_pstruserid character varying DEFAULT NULL::character varying, IN p_stroriginal_brid character varying DEFAULT NULL::character varying, IN p_dtpserverdate timestamp without time zone DEFAULT NULL::timestamp without time zone, INOUT p_result_cursor refcursor DEFAULT 'cur_branch'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
declare
    v_original varchar(3);
begin

    if p_strmode = 'GHD' then

        open p_result_cursor for
            select
                c.fcoid,
                c.fconame
            from dbo.tblcompany c
            where c.fcoid = p_pstrcoid;

    elsif p_strmode = 'G' then

        open p_result_cursor for
            select
                b.fbrid,
                b.fbrname,
                b.fpositionno
            from dbo.tblbranch b
            where b.fcoid = p_pstrcoid
            order by b.fpositionno nulls last, b.fbrid;

    elsif p_strmode = 'S' then

        insert into dbo.tblbranch
            (fcoid, fbrid, fbrname, fpositionno, fcuserid, fcuserdate)
        values
            (p_pstrcoid, p_strbrid, p_strbrname, p_intpositionno,
             p_pstruserid, coalesce(p_dtpserverdate, now()));

    elsif p_strmode = 'M' then

        v_original := coalesce(nullif(p_stroriginal_brid, ''), p_strbrid);

        update dbo.tblbranch
        set fbrid = p_strbrid,
            fbrname = p_strbrname,
            fpositionno = p_intpositionno,
            fmuserid = p_pstruserid,
            fmuserdate = coalesce(p_dtpserverdate, now())
        where fcoid = p_pstrcoid
          and fbrid = v_original;

    elsif p_strmode = 'D' then

        delete from dbo.tblbranch
        where fcoid = p_pstrcoid
          and fbrid = p_strbrid;

    end if;

end;
$procedure$;
