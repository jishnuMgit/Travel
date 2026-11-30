-- Set Posting Account - table dbo.tblstockposting (the posting accounts of each branch) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblstockposting (
    fcoid                    varchar(3)   NOT NULL,
    fbrid                    varchar(3)   NOT NULL,
    fcashsupplieraccountid   varchar(12),
    fcashcustomeraccountid   varchar(12),
    fstockaccountid          varchar(12),
    fsalesaccountid          varchar(12),
    fsalesretaccountid       varchar(12),
    fsalescostaccountid      varchar(12),
    fsalesretcostaccountid   varchar(12),
    fstockadjaccountid       varchar(12),
    froundoffaccountid       varchar(12),
    finputvataccountid       varchar(12),
    foutputvataccountid      varchar(12),
    fcuserid                 varchar(30),
    fcuserdate               timestamp,
    fmuserid                 varchar(12),
    fmuserdate               timestamp,
    CONSTRAINT pk_tblstockposting PRIMARY KEY (fcoid, fbrid)
);
