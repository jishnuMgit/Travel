-- Set Document No. - table dbo.tbldocumentno (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbldocumentno (
    fcoid                varchar(3)  NOT NULL,
    fyear                varchar(4)  NOT NULL,
    fbrid                varchar(3)  NOT NULL,
    fdoctype             varchar(5)  NOT NULL,
    fmoduleid            varchar(4),
    fdocnoprefix         varchar(8),
    fstartseqno          varchar(6),
    fseqnolen            smallint,
    fdocnolen            smallint,
    fstrictserialseqno   boolean,
    fseqnoincrementmode  varchar(6),
    fseqnoresetmode      varchar(6),
    fprintaftersave      smallint,
    fpositionno          smallint DEFAULT 0,
    fcuserid             varchar(30),
    fcuserdate           timestamp,
    fmuserid             varchar(30),
    fmuserdate           timestamp,
    CONSTRAINT pk_tbldocumentno_1 PRIMARY KEY (fcoid, fyear, fbrid, fdoctype)
);
