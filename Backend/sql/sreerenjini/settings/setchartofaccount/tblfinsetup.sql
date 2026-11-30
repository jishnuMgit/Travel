-- Set Chart Of Account - table dbo.tblfinsetup (the Parameter list) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblfinsetup (
    fcoid        varchar(3)   NOT NULL,
    ftype        varchar(10)  NOT NULL,
    fname        varchar(40),
    fpositionno  smallint     NOT NULL
);
