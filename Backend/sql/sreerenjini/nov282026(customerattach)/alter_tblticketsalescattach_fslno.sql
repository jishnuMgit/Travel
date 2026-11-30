-- Ticket Sales - Customer Attach: the line number fslno is added to dbo.tblticketsalescattach and to its key, so a ticket can have MANY files
-- (one row for each file). Run it once on the table made by the first version of tblticketsalescattach.sql (ONE file for each ticket);
-- a row that is already there gets the line 1. Safe to run again.

ALTER TABLE dbo.tblticketsalescattach ADD COLUMN IF NOT EXISTS fslno smallint NOT NULL DEFAULT 1;
ALTER TABLE dbo.tblticketsalescattach ALTER COLUMN fslno DROP DEFAULT;

ALTER TABLE dbo.tblticketsalescattach DROP CONSTRAINT IF EXISTS pk_tblticketsalescattach;
ALTER TABLE dbo.tblticketsalescattach
    ADD CONSTRAINT pk_tblticketsalescattach PRIMARY KEY (fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno);
