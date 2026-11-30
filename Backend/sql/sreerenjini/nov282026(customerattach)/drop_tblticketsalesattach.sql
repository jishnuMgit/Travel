-- Ticket Sales - Customer Attach: the files of a ticket are kept in dbo.tblticketsalescattach now (ONE file for each ticket).
-- This removes the earlier table (many lines for each ticket) and its procedure. Run it AFTER tblticketsalescattach.sql and
-- sp_pageticketsalescattach.sql. Nothing in the earlier table is moved: it had no rows when it was dropped.

DROP PROCEDURE IF EXISTS dbo.sp_pageticketsalesattach;
DROP TABLE IF EXISTS dbo.tblticketsalesattach;
