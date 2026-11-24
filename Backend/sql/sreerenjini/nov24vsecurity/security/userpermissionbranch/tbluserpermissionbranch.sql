-- User Permission - Branch (Security > User Permission - Branch, copied from the STOCK project) - table dbo.tbluserpermissionbranch
-- (the company / branch combinations a user may log in to)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tbluserpermissionbranch (
    fuserid  varchar(30)  NOT NULL,
    fcoid    varchar(3)   NOT NULL,
    fbrid    varchar(3)   NOT NULL,
    CONSTRAINT pk_tbluserpermissionbranch PRIMARY KEY (fuserid, fcoid, fbrid)
);
