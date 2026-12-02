-- Administration (copied from the STOCK project) - table dbo.tblmodule (the modules the documents belong to)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblmodule (
    fcoid        varchar(3)  NOT NULL,
    fmoduleid    varchar(4)  NOT NULL,
    fmodulename  varchar(40),
    fpositionno  smallint,
    CONSTRAINT pk_tblmodule PRIMARY KEY (fcoid, fmoduleid)
);
