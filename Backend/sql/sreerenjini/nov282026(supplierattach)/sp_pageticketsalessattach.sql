-- =====================================================================
-- Ticket Sales - Supplier Attach: the procedure dbo.sp_pageticketsalessattach
-- (table dbo.tblticketsalessattach: MANY files for each ticket, one row for each file, fsuffix = the line of the popup)
--
-- Modes (p_strmode)
--   G   get      the files of the ticket WITHOUT the file contents (a cursor: fslno, ffilename, finvtype, fnote); the service
--                reads the file itself when a line is viewed
--   S   save     ONE new line (p_txtslno): the file name, the file, the Inv. Type and the note (the ticket must be saved first)
--   M   modify   ONE line (p_txtslno): the file name, the Inv. Type and the note; the file only when a new one is given
--                (p_imgfile is NULL = the saved file stays)
--   D1  delete   ONE line (p_txtslno)
--   D   delete   ALL the files of the ticket (of its Sl. No.) (nothing to delete is fine)
--
-- Parameter names follow the screen: p_<element id in lower case>.
--   fcuserdate / fmuserdate = the server date the page sent (p_dtpserverdate), else dbo.getserverdate()
--
-- Run this file yourself in pgAdmin (after tblticketsalessattach.sql). Example (the cursor call must run inside one transaction):
--   BEGIN;
--   CALL dbo.sp_pageticketsalessattach('G', '01', '2026', 'JD', 'B', '1234567890', p_result_cursor => 'cur_sattach');
--   FETCH ALL FROM "cur_sattach";
--   COMMIT;
-- =====================================================================

DROP PROCEDURE IF EXISTS dbo.sp_pageticketsalessattach;

CREATE OR REPLACE PROCEDURE dbo.sp_pageticketsalessattach
(
    IN    p_strmode         varchar(2),
    IN    p_pstrcoid        varchar(3),
    IN    p_pstryear        varchar(4),
    IN    p_lkpbranch       varchar(3),
    IN    p_lkptkttype      varchar(4),
    IN    p_txttktslno      varchar(12),
    IN    p_txtsuffix         varchar(2)    DEFAULT '1',      -- the Sl. No. of the ticket (fsuffix)
    IN    p_txtslno   smallint      DEFAULT NULL,   -- the line of the popup (fslno)
    IN    p_txtfilename     varchar(100)  DEFAULT NULL,
    IN    p_imgfile         bytea         DEFAULT NULL,
    IN    p_txtinvtype      varchar(5)    DEFAULT NULL,
    IN    p_txtnote         varchar(40)   DEFAULT NULL,
    IN    p_pstruserid      varchar(30)   DEFAULT NULL,
    IN    p_dtpserverdate   timestamp     DEFAULT NULL,
    INOUT p_result_cursor   refcursor     DEFAULT 'ticketsalessattach_cursor'
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_now   timestamp;
    v_year  smallint;
BEGIN

    IF COALESCE(BTRIM(p_lkptkttype), '') = '' OR COALESCE(BTRIM(p_txttktslno), '') = ''
       OR COALESCE(BTRIM(p_lkpbranch), '') = '' OR COALESCE(BTRIM(p_pstryear), '') = '' THEN
        RAISE EXCEPTION 'The ticket is not given';
    END IF;

    v_now  := COALESCE(p_dtpserverdate, dbo.getserverdate());
    v_year := p_pstryear::smallint;   -- the year of the table is a number

    -- ---------------------------------------------------------------- GET
    IF p_strmode = 'G' THEN

        OPEN p_result_cursor FOR
            SELECT a.fslno, a.ffilename, a.finvtype, a.fnote
              FROM dbo.tblticketsalessattach AS a
             WHERE a.fcoid = p_pstrcoid AND a.fyear = v_year AND a.fbrid = p_lkpbranch
               AND a.ftkttypeid = p_lkptkttype AND a.ftktslno = p_txttktslno
               AND a.fsuffix = COALESCE(p_txtsuffix, '1')
             ORDER BY a.fslno;

    -- --------------------------------------------------------------- SAVE
    ELSIF p_strmode = 'S' THEN

        IF NOT EXISTS (SELECT 1 FROM dbo.tblticketsales AS t
                        WHERE t.fcoid = p_pstrcoid AND t.fbrid = p_lkpbranch
                          AND t.ftickettypeid = p_lkptkttype AND t.fticketslno = p_txttktslno
                          AND t.fsuffix = COALESCE(p_txtsuffix, '1')) THEN
            RAISE EXCEPTION 'The ticket must be saved before its files are attached';
        END IF;

        INSERT INTO dbo.tblticketsalessattach
            (fcoid, fyear, fbrid, ftkttypeid, ftktslno, fsuffix, fslno, ffilename, ffile, finvtype, fnote, fcuserid, fcuserdate)
        VALUES
            (p_pstrcoid, v_year, p_lkpbranch, p_lkptkttype, p_txttktslno, COALESCE(p_txtsuffix, '1'), p_txtslno,
             NULLIF(BTRIM(p_txtfilename), ''), p_imgfile, NULLIF(BTRIM(p_txtinvtype), ''), NULLIF(BTRIM(p_txtnote), ''),
             p_pstruserid, v_now);

    -- ------------------------------------------------------------- MODIFY
    ELSIF p_strmode = 'M' THEN

        UPDATE dbo.tblticketsalessattach
           SET ffilename  = NULLIF(BTRIM(p_txtfilename), ''),
               ffile      = COALESCE(p_imgfile, ffile),   -- no new file: the file stays
               finvtype   = NULLIF(BTRIM(p_txtinvtype), ''),
               fnote      = NULLIF(BTRIM(p_txtnote), ''),
               fmuserid   = p_pstruserid,
               fmuserdate = v_now
         WHERE fcoid = p_pstrcoid AND fyear = v_year AND fbrid = p_lkpbranch
           AND ftkttypeid = p_lkptkttype AND ftktslno = p_txttktslno
           AND fsuffix = COALESCE(p_txtsuffix, '1') AND fslno = p_txtslno;

    -- ------------------------------------------------------- DELETE ONE
    ELSIF p_strmode = 'D1' THEN

        DELETE FROM dbo.tblticketsalessattach
         WHERE fcoid = p_pstrcoid AND fyear = v_year AND fbrid = p_lkpbranch
           AND ftkttypeid = p_lkptkttype AND ftktslno = p_txttktslno
           AND fsuffix = COALESCE(p_txtsuffix, '1') AND fslno = p_txtslno;

    -- ------------------------------------------------------- DELETE ALL
    ELSIF p_strmode = 'D' THEN

        DELETE FROM dbo.tblticketsalessattach
         WHERE fcoid = p_pstrcoid AND fyear = v_year AND fbrid = p_lkpbranch
           AND ftkttypeid = p_lkptkttype AND ftktslno = p_txttktslno AND fsuffix = COALESCE(p_txtsuffix, '1');

    ELSE
        RAISE EXCEPTION 'Mode % is not known', p_strmode;
    END IF;

END;
$$;
