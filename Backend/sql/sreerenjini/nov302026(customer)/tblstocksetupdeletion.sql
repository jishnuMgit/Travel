-- Finance > Setup > Customer - table dbo.tblstocksetupdeletion (for a search key: the tables / columns that must have no rows before a setup record may be changed or deleted; read by dbo.sp_havetrans) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblstocksetupdeletion (
    fcoid       varchar(3)   NOT NULL,
    fsearchkey  varchar(40)  NOT NULL,
    ftblname    varchar(40),
    ffldname    varchar(40),
    fnote       varchar(60)
);
