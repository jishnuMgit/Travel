-- Set Active Period - dbo.sp_pagesetactiveperiod (copied from the STOCK project)
-- Safe to run again.

DROP PROCEDURE IF EXISTS dbo.sp_pagesetactiveperiod(character varying, character varying, character varying, date, date, character varying, refcursor);

CREATE OR REPLACE PROCEDURE dbo.sp_pagesetactiveperiod(
    IN p_strmode       character varying,
    IN p_pstrcoid      character varying,
    IN p_strbrid       character varying DEFAULT NULL::character varying,
    IN p_dtpfromdate   date              DEFAULT NULL::date,
    IN p_dtptodate     date              DEFAULT NULL::date,
    IN p_pstruserid    character varying DEFAULT NULL::character varying,
    IN p_dtpserverdate timestamp without time zone DEFAULT NULL::timestamp without time zone,
    IN p_result_cursor refcursor         DEFAULT 'cur_activeperiod'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
BEGIN

    IF p_strmode = 'G' THEN

        OPEN p_result_cursor FOR
            SELECT
                b.fbrid,
                b.fbrname,
                to_char(b.factivefromdate, 'YYYY-MM-DD') AS factivefromdate,
                to_char(b.factivetodate,   'YYYY-MM-DD') AS factivetodate
            FROM dbo.tblbranch b
            WHERE b.fcoid = p_pstrcoid
              AND dbo.userbranches(p_pstrcoid, p_pstruserid, b.fbrid)
            ORDER BY b.fpositionno, b.fbrid;

    ELSIF p_strmode = 'M' THEN

        UPDATE dbo.tblbranch SET
            factivefromdate = p_dtpfromdate,
            factivetodate   = p_dtptodate,
            fmuserid        = p_pstruserid,
            fmuserdate      = coalesce(p_dtpserverdate, now())
        WHERE fcoid = p_pstrcoid
          AND fbrid = p_strbrid;

    END IF;

END;
$procedure$;
