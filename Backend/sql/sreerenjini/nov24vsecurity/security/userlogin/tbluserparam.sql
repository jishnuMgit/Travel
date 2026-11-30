-- User Login (Security > User Login, copied from the STOCK project) - table dbo.tbluserparam (the User Type / User Status lists)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbluserparam (
    fcoid        varchar(3)  NOT NULL,
    fptype       varchar(8)  NOT NULL,
    fpid         varchar(4)  NOT NULL,
    fpname       varchar(40),
    fpnote       varchar(40),
    fpositionno  smallint,
    CONSTRAINT pk_tbluserparam PRIMARY KEY (fcoid, fptype, fpid)
);
