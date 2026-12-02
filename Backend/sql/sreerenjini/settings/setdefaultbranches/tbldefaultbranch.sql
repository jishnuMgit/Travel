-- Set Default Branch - table dbo.tbldefaultbranch (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbldefaultbranch (
    fcoid       varchar(3)   NOT NULL,
    fuserid     varchar(30)  NOT NULL,
    fdefbrid    varchar(3),
    fcuserid    varchar(30),
    fcuserdate  timestamp,
    CONSTRAINT pk_tbldefaultbranch PRIMARY KEY (fcoid, fuserid)
);
