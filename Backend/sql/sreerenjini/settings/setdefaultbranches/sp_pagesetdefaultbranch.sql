-- Set Default Branch - dbo.sp_pagesetdefaultbranch (copied from the STOCK project)
-- Safe to run again.

CREATE OR REPLACE PROCEDURE dbo.sp_pagesetdefaultbranch(IN p_strmode character varying, IN p_pstrcoid character varying, IN p_struserid character varying DEFAULT NULL::character varying, IN p_strdefbrid character varying DEFAULT NULL::character varying, IN p_original_fuserid character varying DEFAULT NULL::character varying, IN p_pstruserid character varying DEFAULT NULL::character varying, IN p_dtpserverdate timestamp without time zone DEFAULT NULL::timestamp without time zone, IN p_result_cursor refcursor DEFAULT 'cur_defaultbranch'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
BEGIN

    IF p_strmode = 'G' THEN

        OPEN p_result_cursor FOR
            SELECT
                fuserid,
                fdefbrid
            FROM dbo.tbldefaultbranch
            WHERE fcoid = p_pstrcoid
              AND (dbo.getusertype(p_pstrcoid, p_pstruserid) = 'AU'
                   OR fuserid = p_pstruserid)
            ORDER BY fuserid;

    ELSIF p_strmode = 'S' THEN

        INSERT INTO dbo.tbldefaultbranch (
            fcoid, fuserid, fdefbrid, fcuserid, fcuserdate
        )
        VALUES (
            p_pstrcoid, p_struserid, p_strdefbrid, p_pstruserid, coalesce(p_dtpserverdate, now())
        );

    ELSIF p_strmode = 'M' THEN

        UPDATE dbo.tbldefaultbranch SET
            fuserid    = p_struserid,
            fdefbrid   = p_strdefbrid,
            fcuserid   = p_pstruserid,
            fcuserdate = coalesce(p_dtpserverdate, now())
        WHERE fcoid = p_pstrcoid
          AND fuserid = p_original_fuserid;

    ELSIF p_strmode = 'D' THEN

        DELETE FROM dbo.tbldefaultbranch
        WHERE fcoid = p_pstrcoid
          AND fuserid = p_original_fuserid;

    END IF;

END;
$procedure$;
