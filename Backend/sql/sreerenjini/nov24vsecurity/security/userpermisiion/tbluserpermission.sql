-- User Login (Security > User Login, copied from the STOCK project) - table dbo.tbluserpermission
-- (the buttons a restricted user may use on each menu; read by the menu and by the Save / Delete rights check)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbluserpermission (
    fcoid         varchar(3)   NOT NULL,
    fuserid       varchar(30)  NOT NULL,
    fmenuid       varchar(15)  NOT NULL,
    fuserbuttons  varchar(10)  NOT NULL DEFAULT '0',
    CONSTRAINT pk_tbluserpermission PRIMARY KEY (fcoid, fuserid, fmenuid)
);
