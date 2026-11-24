-- Administration (copied from the STOCK project) - Year: dbo.sp_pageyear
-- Safe to run again.

CREATE OR REPLACE PROCEDURE dbo.sp_pageyear(IN p_strmode character varying, IN p_pstrcoid character varying, IN p_strbrid character varying DEFAULT NULL::character varying, IN p_intyear smallint DEFAULT 0, IN p_pstruserid character varying DEFAULT NULL::character varying, IN p_dtpserverdate timestamp without time zone DEFAULT NULL::timestamp without time zone, INOUT p_result_cursor refcursor DEFAULT 'cur_year'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
begin

    if p_strmode = 'G' then

        open p_result_cursor for
            select
                y.fbrid,
                y.fyear
            from dbo.tblyear y
            where y.fcoid = p_pstrcoid
              and y.fyearclosestatus = 'Open'
            order by y.fbrid, y.fyear;

    elsif p_strmode = 'S' then

        if exists (
            select 1 from dbo.tblyear
            where fcoid = p_pstrcoid
              and fyear = p_intyear
              and fbrid = p_strbrid
        ) then

            update dbo.tblyear
            set fyearclosestatus = 'Open',
                fyearclosestatusid = 'O',
                fmuserid = p_pstruserid,
                fmuserdate = coalesce(p_dtpserverdate, now())
            where fcoid = p_pstrcoid
              and fyear = p_intyear
              and fbrid = p_strbrid;

        else

            insert into dbo.tblyear
                (fcoid, fyear, fbrid, fyearclosestatus, fyearclosestatusid,
                 fcuserid, fcuserdate)
            values
                (p_pstrcoid, p_intyear, p_strbrid, 'Open', 'O',
                 p_pstruserid, coalesce(p_dtpserverdate, now()));

        end if;

    elsif p_strmode = 'D' then

        delete from dbo.tblyear
        where fcoid = p_pstrcoid
          and fbrid = p_strbrid
          and fyear = p_intyear
          and fyearclosestatus = 'Open';

    end if;

end;
$procedure$;
