-- Administration (copied from the STOCK project) - Company: dbo.sp_pagecompany
-- Safe to run again.

CREATE OR REPLACE PROCEDURE dbo.sp_pagecompany(IN p_mode character varying, IN p_coid character varying DEFAULT NULL::character varying, IN p_coname character varying DEFAULT NULL::character varying, IN p_coname_ar character varying DEFAULT NULL::character varying, IN p_coname_short character varying DEFAULT NULL::character varying, IN p_coname_qr character varying DEFAULT NULL::character varying, IN p_covatno character varying DEFAULT NULL::character varying, IN p_covatno_ar character varying DEFAULT NULL::character varying, IN p_piexpenseaccountgroup character varying DEFAULT NULL::character varying, IN p_bg2arap character varying DEFAULT NULL::character varying, IN p_ycmethod character varying DEFAULT NULL::character varying, IN p_original_coid character varying DEFAULT NULL::character varying, IN p_userid character varying DEFAULT NULL::character varying, INOUT p_cursor refcursor DEFAULT NULL::refcursor)
 LANGUAGE plpgsql
AS $procedure$
DECLARE
    v_count   int;
    v_tmpcoid varchar(3);
    v_bg2arap boolean;
BEGIN
    v_bg2arap := CASE p_bg2arap WHEN 'Yes' THEN true WHEN 'No' THEN false ELSE NULL END;

    -- G: list all / F: fetch one (rows returned through the cursor)
    IF p_mode IN ('G', 'F') THEN
        p_cursor := COALESCE(p_cursor, 'cur_company'::refcursor);

        OPEN p_cursor FOR
            SELECT c.fcoid, c.fconame, c.fconame_ar, c.fconame_short, c.fconame_qr,
                   c.fcovatno, c.fcovatno_ar, c.fpiexpenseaccountgroup,
                   CASE c.fbg2arap WHEN true THEN 'Yes' WHEN false THEN 'No' ELSE 'Yes/No' END AS fbg2arap,
                   c.fycmethod, c.fcostatus
            FROM dbo.tblcompany c
            WHERE p_mode = 'G' OR c.fcoid = p_coid
            ORDER BY c.fpositionno, c.fcoid;
        RETURN;
    END IF;

    -- S: insert
    IF p_mode = 'S' THEN
        INSERT INTO dbo.tblcompany (fcoid, fconame, fconame_ar, fconame_short, fconame_qr,
                                    fcovatno, fcovatno_ar, fpiexpenseaccountgroup,
                                    fbg2arap, fycmethod, fcostatus, fcuserid, fcuserdate)
        VALUES (p_coid, p_coname, p_coname_ar, p_coname_short, p_coname_qr,
                p_covatno, p_covatno_ar, p_piexpenseaccountgroup,
                v_bg2arap, p_ycmethod, 'A', p_userid, now());

        -- SELECT COUNT(*) INTO v_count FROM dbo.tblaccount WHERE fcoid = p_coid;
        -- IF v_count = 0 THEN
        --     INSERT INTO dbo.tblaccount (fcoid, fgaccountid, faccountname, faccountgroupid,
        --                                  faccounttypeid, faccountlevel, fgrouporhead, fstatus)
        --     VALUES (p_coid, '10000000', 'ASSET',     '10000000', 1, 1, 'G', 1),
        --            (p_coid, '20000000', 'LIABILITY', '20000000', 2, 1, 'G', 1),
        --            (p_coid, '30000000', 'INCOME',    '30000000', 3, 1, 'G', 1),
        --            (p_coid, '40000000', 'EXPENSE',   '40000000', 4, 1, 'G', 1);
        -- END IF;

        -- SELECT MIN(c.fcoid) INTO v_tmpcoid FROM dbo.tblcompany c WHERE c.fcoid <> p_coid;
        -- IF v_tmpcoid IS NOT NULL
        --    AND NOT EXISTS (SELECT 1 FROM dbo.tblsetupdeletion s WHERE s.fcoid = p_coid) THEN
        --     INSERT INTO dbo.tblsetupdeletion (fcoid, fsearchkey, ftblname, ffldname)
        --     SELECT p_coid, s.fsearchkey, s.ftblname, s.ffldname
        --     FROM dbo.tblsetupdeletion s WHERE s.fcoid = v_tmpcoid;
        -- END IF;
        RETURN;
    END IF;

    -- M: update
    IF p_mode = 'M' THEN
        UPDATE dbo.tblcompany
        SET fcoid = p_coid,
            fconame = p_coname,
            fconame_ar = p_coname_ar,
            fconame_short = p_coname_short,
            fconame_qr = p_coname_qr,
            fcovatno = p_covatno,
            fcovatno_ar = p_covatno_ar,
            fpiexpenseaccountgroup = p_piexpenseaccountgroup,
            fbg2arap = v_bg2arap,
            fycmethod = p_ycmethod,
            fmuserid = p_userid,
            fmuserdate = now()
        WHERE fcoid = p_original_coid;
        RETURN;
    END IF;

    -- M1: cascade changed CoID to tblYear
    IF p_mode = 'M1' THEN
        UPDATE dbo.tblyear SET fcoid = p_coid WHERE fcoid = p_original_coid;
        RETURN;
    END IF;

    -- D: delete
    IF p_mode = 'D' THEN
        DELETE FROM dbo.tblcompany       WHERE fcoid = p_original_coid;
        -- DELETE FROM dbo.tblsetupdeletion WHERE fcoid = p_original_coid;
        RETURN;
    END IF;
END;
$procedure$;
