-- User Audit (Security > User Audit, copied from the STOCK project) - dbo.sp_pageuseraudit
-- Safe to run again.

-- Travel difference from STOCK: the audit table of Travel names its key column fid (STOCK: id), so the list is ordered by a.fid.

CREATE OR REPLACE PROCEDURE dbo.sp_pageuseraudit(IN p_pstrcoid character varying, IN p_rdguser smallint, IN p_struserid character varying, IN p_rdgaction smallint, IN p_stractionid character varying, IN p_dtpfromdate date, IN p_dtptodate date, IN p_pstruserid character varying, INOUT p_result_cursor refcursor DEFAULT 'cur_pageuseraudit'::refcursor)
 LANGUAGE plpgsql
AS $procedure$
BEGIN

    OPEN p_result_cursor FOR
        SELECT
            a.fyear,
            a.fbrid,
            b.fbrname,
            a.fdoctype,
            -- the key is branch + doc type + doc no: take the doc no off the end
            substr(
                COALESCE(a.fscreenkey, ''),
                length(COALESCE(a.fbrid, '')) + length(COALESCE(a.fdoctype, '')) + 1
            )::character varying AS fdocno,
            a.fscreenname,
            a.faction,
            a.fnote,
            a.fuserid,
            -- the audit date and time as text (16 Jun 2026 09:42:34), so no
            -- time zone can move it
            to_char(a.fuserdate, 'DD Mon YYYY HH24:MI:SS') AS fuserdate
        FROM dbo.tbluseraudit a
        LEFT JOIN dbo.tblbranch b
               ON b.fcoid = a.fcoid
              AND b.fbrid = a.fbrid
        WHERE a.fcoid = p_pstrcoid
          -- an Admin User sees every user, anyone else only themselves
          AND (dbo.getusertype(p_pstrcoid, p_pstruserid) = 'AU'
               OR a.fuserid = p_pstruserid)
          -- one user, or every user
          AND (p_rdguser <> 0
               OR a.fuserid = p_struserid)
          -- one action, or every action
          AND (p_rdgaction <> 0
               OR a.faction = p_stractionid)
          -- the period, the to date counting the whole day
          AND a.fuserdate >= p_dtpfromdate
          AND a.fuserdate <  p_dtptodate + 1
        ORDER BY
            a.fuserid,
            a.fuserdate,
            a.fid;

END;
$procedure$;
