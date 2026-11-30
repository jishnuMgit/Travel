-- Finance > Setup > Customer - table dbo.tblcustsupcountry (the Country list of the Customer / Supplier screens) (copied from the STOCK project)
-- Safe to run again.

CREATE TABLE IF NOT EXISTS dbo.tblcustsupcountry (
    fcoid           varchar(3)   NOT NULL,
    fcountryid      varchar(4)   NOT NULL,
    fcountryname    varchar(50),
    fcountryname_a  varchar(50),
    fuserid         varchar(20),
    fuserdate       timestamp,
    fpositionno     smallint,
    CONSTRAINT pk_tblcustsupcountry PRIMARY KEY (fcoid, fcountryid)
);
