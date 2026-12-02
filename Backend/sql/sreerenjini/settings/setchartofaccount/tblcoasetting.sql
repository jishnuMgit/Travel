-- Set Chart Of Account - table dbo.tblcoasetting (the account each parameter is set to) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblcoasetting (
    fcoid        varchar(3)   NOT NULL,
    fslno        smallint     NOT NULL,
    ftype        varchar(10)  NOT NULL,
    fgaccountid  varchar(12),
    fgph         varchar(1),
    fcuserid     varchar(30),
    fcuserdate   timestamp,
    fmuserid     varchar(30),
    fmuserdate   timestamp,
    CONSTRAINT pk_tblcoasetting PRIMARY KEY (fcoid, fslno, ftype)
);
