-- Ticket Sales - Customer Attach: the table dbo.tblticketsalescattach
-- (the old SQL Server tblTicketSalesCAttach, with a line number: MANY files and their notes for each ticket)
--
--   key = fcoid, fyear, fbrid, ftickettypeid, fticketslno, fslno   (the Ticket Type + Ticket No. of the branch, of the year;
--         fsuffix = the Sl. No. of the ticket, fslno = the line of the Customer Attach popup)
--   ffilename = the File Name, ffile = the file itself (bytea; any type of file), fnote = the Note
--
-- Run this file yourself in pgAdmin. Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblticketsalescattach (
    fcoid          varchar(3)   NOT NULL,
    fyear          varchar(4)   NOT NULL,
    fbrid          varchar(3)   NOT NULL,
    ftickettypeid  varchar(4)   NOT NULL,
    fticketslno    varchar(12)  NOT NULL,
    fsuffix        varchar(2)   NOT NULL,
    fslno          smallint     NOT NULL,
    ffilename      varchar(100),
    ffile          bytea,
    fnote          varchar(40),
    fcuserid       varchar(30),
    fcuserdate     timestamp,
    fmuserid       varchar(30),
    fmuserdate     timestamp,
    CONSTRAINT pk_tblticketsalescattach PRIMARY KEY (fcoid, fyear, fbrid, ftickettypeid, fticketslno, fsuffix, fslno)
);
