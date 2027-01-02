-- =====================================================================
-- dbo.sp_pageticketsalesb - the Ticket Sales screen, the customer line (dbo.tblticketsalesb)
-- the port of the old SP_frmTktSalesB
--
--   G  the customer line of one ticket  (cursor: the line's columns)
--   S  save the customer line of a new ticket
--   M  modify the customer line
--   D  delete all the customer lines of the ticket
--
-- Called after dbo.sp_pageticketsales, in the same transaction (the backend).
-- The rules are here, so they hold whoever calls it:
--   * the ticket must exist (dbo.sp_pageticketsales saves it first)
--   * Customer is required
--   * one customer row for each ticket (and Sl. No.): the table is the tech lead's tblticketsalesb, its key has no line number
-- A rule that fails is a RAISE EXCEPTION (SQLSTATE P0001) whose message the screen shows as it is.
--
-- The table (dbo.tblticketsalesb): key = fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno (Sl. No. of the ticket), frevno;
-- fcuserid / fcuserdate = created by, fmuserid / fmuserdate = modified by.
--
-- Parameter names follow the screen: p_<element id of the form, in lower case>. p_pstr... are the logged-in values.
-- The ORDER follows the screen too: the ticket (Ticket Type, Ticket No., Branch, Date), the grid columns left to right
-- (Customer, Division, B.Type, Fare, Tax, S. Chg., VAT Amt., S. Chg. V., Inv. Amt.), the amounts the grid keeps without a column
-- (VAT %, CD. charge and its VAT, MF, S. Chg. type and %), then Ref. 1-4. The parameters, the INSERT and the UPDATE use this order.
-- =====================================================================

DROP PROCEDURE IF EXISTS dbo.sp_pageticketsalesb;

CREATE OR REPLACE PROCEDURE dbo.sp_pageticketsalesb
(
    IN    p_strmode           varchar(2),
    IN    p_pstrcoid          varchar(3),
    IN    p_pstryear          varchar(4),
    IN    p_lkptkttype        varchar(4),
    IN    p_txttktslno        varchar(12),
    IN    p_txtslno             smallint      DEFAULT 1,
    IN    p_txtrevno          smallint      DEFAULT 0,
    IN    p_lkpbranch         varchar(3)    DEFAULT NULL,
    IN    p_dtprepdate           date          DEFAULT NULL,
    IN    p_lkplinecustomer   varchar(12)   DEFAULT NULL,
    IN    p_lkplinedivision   varchar(4)    DEFAULT NULL,
    IN    p_txtlinebtype      varchar(3)    DEFAULT NULL,
    IN    p_txtlinefare       numeric(18,2) DEFAULT 0,
    IN    p_txtlinetax        numeric(18,2) DEFAULT 0,
    IN    p_txtlineschg       numeric(18,2) DEFAULT 0,
    IN    p_txtlinevatamt     numeric(18,2) DEFAULT 0,
    IN    p_txtlineschgv      numeric(18,2) DEFAULT 0,
    IN    p_txtlineinvamt     numeric(18,2) DEFAULT 0,
    IN    p_txtlinevatper     numeric(18,2) DEFAULT 0,
    IN    p_txtlinehcharge    numeric(18,2) DEFAULT 0,
    IN    p_txtlinehscvatamt  numeric(18,2) DEFAULT 0,
    IN    p_txtlinemf         numeric(18,2) DEFAULT 0,
    IN    p_txtlinemfwovat    numeric(18,2) DEFAULT 0,
    IN    p_txtlinemfvatamt   numeric(18,2) DEFAULT 0,
    IN    p_txtlineschgtype   varchar(2)    DEFAULT NULL,
    IN    p_txtlineschgper    numeric(18,2) DEFAULT 0,
    IN    p_txtref1           varchar(30)   DEFAULT NULL,
    IN    p_txtref2           varchar(30)   DEFAULT NULL,
    IN    p_txtref3           varchar(30)   DEFAULT NULL,
    IN    p_txtref4           varchar(30)   DEFAULT NULL,
    IN    p_txtorigin         varchar(2)    DEFAULT 'M',       -- Origin: M = entered by hand on this screen
    IN    p_pstruserid        varchar(30)   DEFAULT NULL,
    IN    p_dtpserverdate     timestamp     DEFAULT NULL,   -- the time of the save: the page gets it from /datetime/server-date and sends it
    INOUT p_result_cursor     refcursor     DEFAULT 'ticketsalesb_cursor'
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_group  varchar(4);
    v_ticketno varchar(16);   -- Airline No. + ' ' + Ticket No., the same as the ticket's
    -- the time of the save: the one the page sent (checked by the service), else the common server date (sql/common/fn_getserverdate.sql)
    v_now    timestamp := COALESCE(p_dtpserverdate, dbo.getserverdate());
BEGIN

    IF COALESCE(BTRIM(p_lkptkttype), '') = '' OR COALESCE(BTRIM(p_txttktslno), '') = ''
       OR COALESCE(BTRIM(p_lkpbranch), '') = '' OR COALESCE(BTRIM(p_pstryear), '') = '' THEN
        RAISE EXCEPTION 'The ticket is not given';
    END IF;

    -- ---------------------------------------------------------------- GET
    IF p_strmode = 'G' THEN

        OPEN p_result_cursor FOR
        SELECT b.*
          FROM dbo.tblticketsalesb AS b
         WHERE b.fcoid = p_pstrcoid
           AND b.fbrid = p_lkpbranch
           AND b.ftickettypeid = p_lkptkttype
           AND b.fticketslno = p_txttktslno AND b.fslno = p_txtslno
           AND b.frevno = p_txtrevno
         ORDER BY b.fyear DESC;   -- the year is not needed to get a ticket: the newest year first

    -- ------------------------------------------------------- SAVE / MODIFY
    ELSIF p_strmode IN ('S', 'M') THEN

        IF COALESCE(BTRIM(p_lkplinecustomer), '') = '' THEN
            RAISE EXCEPTION 'Please select ''Customer''';
        END IF;

        -- the ticket is saved (or modified) first: its Ticket No. and service type group go to the customer row
        SELECT t.fservicetypegroupid, t.fticketno
          INTO v_group, v_ticketno
          FROM dbo.tblticketsales AS t
         WHERE t.fcoid = p_pstrcoid AND t.fyear = p_pstryear AND t.fbrid = p_lkpbranch
           AND t.ftickettypeid = p_lkptkttype AND t.fticketslno = p_txttktslno AND t.fslno = p_txtslno
           AND t.frevno = p_txtrevno;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Ticket ''%-%'' is not saved yet', p_lkptkttype, p_txttktslno;
        END IF;

        -- a new customer row must not exist yet; the row of a ticket that is modified must exist
        IF (p_strmode = 'S') = EXISTS (SELECT 1 FROM dbo.tblticketsalesb
                                        WHERE fcoid = p_pstrcoid AND fyear = p_pstryear AND fbrid = p_lkpbranch
                                          AND ftickettypeid = p_lkptkttype AND fticketslno = p_txttktslno
                                          AND fslno = p_txtslno AND frevno = p_txtrevno) THEN
            IF p_strmode = 'S' THEN
                RAISE EXCEPTION 'The customer of ticket ''%-%'' is saved already', p_lkptkttype, p_txttktslno;
            END IF;
            RAISE EXCEPTION 'The customer line of ticket ''%-%'' was changed or removed by someone else. Cancel and try again',
                            p_lkptkttype, p_txttktslno;
        END IF;

        -- ONE statement: it inserts the customer row, or (when it is saved already) updates the same columns; the columns this
        -- procedure does not write (invoice ...) keep their values, and the created-by columns are written only by the first save
        INSERT INTO dbo.tblticketsalesb
           (fcoid, fyear, ftickettypeid, fticketslno, fslno, frevno, fbrid, fticketno, fservicetypegroupid, frepdate,
            fcustomerid, fdivid, fbusinesstypeid, ftotfare, ftaxamt, fagencycharge, fvatamt, fscvatamt,
            fbillingamt, fvatper, fh_agencycharge, fh_scvatamt, fmf, fmfwovat, fmfvatamt, fservicechargetype,
            fservicechargeper, frefno, frefno2, frefno3, frefno4, forigin, fcuserid, fcuserdate)
    VALUES (p_pstrcoid, p_pstryear, p_lkptkttype, p_txttktslno, COALESCE(p_txtslno, 1), p_txtrevno, p_lkpbranch,
            v_ticketno, COALESCE(v_group, 'TKT'), p_dtprepdate, BTRIM(p_lkplinecustomer), NULLIF(BTRIM(p_lkplinedivision), ''),
            NULLIF(BTRIM(p_txtlinebtype), ''), p_txtlinefare, p_txtlinetax, p_txtlineschg, p_txtlinevatamt,
            p_txtlineschgv, p_txtlineinvamt, p_txtlinevatper, p_txtlinehcharge, p_txtlinehscvatamt, p_txtlinemf,
            p_txtlinemfwovat, p_txtlinemfvatamt, NULLIF(BTRIM(p_txtlineschgtype), ''), p_txtlineschgper,
            NULLIF(BTRIM(p_txtref1), ''), NULLIF(BTRIM(p_txtref2), ''), NULLIF(BTRIM(p_txtref3), ''),
            NULLIF(BTRIM(p_txtref4), ''), COALESCE(NULLIF(BTRIM(p_txtorigin), ''), 'M'), p_pstruserid, v_now)
        ON CONFLICT (fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno, frevno)
        DO UPDATE SET fticketno              = EXCLUDED.fticketno,
                       fservicetypegroupid    = EXCLUDED.fservicetypegroupid,
                       frepdate               = EXCLUDED.frepdate,
                       fcustomerid            = EXCLUDED.fcustomerid,
                       fdivid                 = EXCLUDED.fdivid,
                       fbusinesstypeid        = EXCLUDED.fbusinesstypeid,
                       ftotfare               = EXCLUDED.ftotfare,
                       ftaxamt                = EXCLUDED.ftaxamt,
                       fagencycharge          = EXCLUDED.fagencycharge,
                       fvatamt                = EXCLUDED.fvatamt,
                       fscvatamt              = EXCLUDED.fscvatamt,
                       fbillingamt            = EXCLUDED.fbillingamt,
                       fvatper                = EXCLUDED.fvatper,
                       fh_agencycharge        = EXCLUDED.fh_agencycharge,
                       fh_scvatamt            = EXCLUDED.fh_scvatamt,
                       fmf                    = EXCLUDED.fmf,
                       fmfwovat               = EXCLUDED.fmfwovat,
                       fmfvatamt              = EXCLUDED.fmfvatamt,
                       fservicechargetype     = EXCLUDED.fservicechargetype,
                       fservicechargeper      = EXCLUDED.fservicechargeper,
                       frefno                 = EXCLUDED.frefno,
                       frefno2                = EXCLUDED.frefno2,
                       frefno3                = EXCLUDED.frefno3,
                       frefno4                = EXCLUDED.frefno4,
                       forigin                = EXCLUDED.forigin,
                       fmuserid               = p_pstruserid,
                       fmuserdate             = v_now;

    -- ------------------------------------------------------------- DELETE
    ELSIF p_strmode = 'D' THEN

        DELETE FROM dbo.tblticketsalesb
         WHERE fcoid = p_pstrcoid
           AND fyear = p_pstryear
           AND fbrid = p_lkpbranch
           AND ftickettypeid = p_lkptkttype
           AND fticketslno = p_txttktslno AND fslno = p_txtslno
           AND frevno = p_txtrevno;

    ELSE
        RAISE EXCEPTION 'invalid mode: %', p_strmode;
    END IF;
END;
$$;
