-- Administration (copied from the STOCK project) - table dbo.tbldocument (Administration > Document)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbldocument (
    fcoid        varchar(3)  NOT NULL,
    fdoctype     varchar(5)  NOT NULL,
    fmoduleid    varchar(4),
    fdocname     varchar(40),
    fdocname_ar  varchar(40),
    ftobepost    boolean     DEFAULT true,
    fpositionno  smallint    DEFAULT 0,
    fcuserid     varchar(30),
    fcuserdate   timestamp,
    fmuserid     varchar(30),
    fmuserdate   timestamp,
    CONSTRAINT pk_tbldocument PRIMARY KEY (fcoid, fdoctype)
);
