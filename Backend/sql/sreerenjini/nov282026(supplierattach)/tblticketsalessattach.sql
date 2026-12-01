-- Ticket Sales - Supplier Attach: the table dbo.tblticketsalessattach
-- (the old SQL Server tblTicketSalesSAttach, with a line number: MANY files and their notes for each ticket)
--
--   key = fcoid, fyear, fbrid, ftkttypeid, ftktslno, fslno   (the Ticket Type + Ticket No. of the branch, of the year;
--         fsuffix = the Sl. No. of the ticket, fslno = the line of the Supplier Attach popup)
--   ffilename = the File Name, ffile = the file itself (bytea; any type of file), finvtype = the Inv. Type (5 characters),
--   fnote = the Note
--
-- Run this file yourself in pgAdmin. Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblticketsalessattach (
    fcoid       varchar(3)   NOT NULL,
    fyear       smallint     NOT NULL,
    fbrid       varchar(3)   NOT NULL,
    ftkttypeid  varchar(4)   NOT NULL,
    ftktslno    varchar(12)  NOT NULL,
    fsuffix        varchar(2)   NOT NULL,
    fslno          smallint     NOT NULL,
    ffilename   varchar(100),
    ffile       bytea,
    finvtype    varchar(5),
    fnote       varchar(40),
    fcuserid    varchar(30),
    fcuserdate  timestamp,
    fmuserid    varchar(30),
    fmuserdate  timestamp,
    CONSTRAINT pk_tblticketsalessattach PRIMARY KEY (fcoid, fyear, fbrid, ftkttypeid, ftktslno, fsuffix, fslno)
);
