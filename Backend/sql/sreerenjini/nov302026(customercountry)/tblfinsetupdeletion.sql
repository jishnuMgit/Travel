-- Finance > Setup > Customer/Supplier Country - table dbo.tblfinsetupdeletion (the Finance tables that must have no rows for a setup record; read by dbo.havetrans) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblfinsetupdeletion (
    fcoid       varchar(3)  NOT NULL,
    fsearchkey  varchar(40)  NOT NULL,
    ftblname    varchar(40),
    ffldname    varchar(40),
    fnote       varchar(60)
);
