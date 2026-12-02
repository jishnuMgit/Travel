-- Ticket Type: the column fservicetypegroupid is removed from dbo.tbltickettype (every ticket type was in the group TKT).
-- Run sp_pageticketsales.sql FIRST: the ticket save procedure used this column as the fallback group of a ticket; it uses 'TKT' now.
-- (The other tables that have fservicetypegroupid - tblservicetype, tblservicetypegroup, tblticketsales, tblticketsalesb,
--  tblticketsalescnj, tblservicechargepolicy - keep it.)

ALTER TABLE dbo.tbltickettype DROP COLUMN IF EXISTS fservicetypegroupid;
