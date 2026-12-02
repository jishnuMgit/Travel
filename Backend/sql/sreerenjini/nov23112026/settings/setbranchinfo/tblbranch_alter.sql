-- Set Branch Info - table dbo.tblbranch (already in Travel): the columns of the STOCK table that Travel does not have yet (copied from the STOCK project)
-- Safe to run again.

-- Travel's tblbranch has its own address / licence columns (faddress1, fbuildingno_a, ftourismlicenseno ...). These are the columns the Set Branch Info
-- screen and procedure of STOCK use; they are added next to them, the Travel columns are left as they are.
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbrname_ar           varchar(40);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress           varchar(200);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress_ar        varchar(200);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbrcontact           varchar(60);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbrphone             varchar(60);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbuildingno_ar       varchar(4);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fstreetname_ar       varchar(30);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fdistrict_ar         varchar(30);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fcity_ar             varchar(30);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fcountry_ar          varchar(30);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fpostalcode_ar       varchar(5);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fadditionalno_ar     varchar(4);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fcrno_ar             varchar(10);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress1          varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress2          varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress3          varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress4          varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress1_ar       varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress2_ar       varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress3_ar       varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fbraddress4_ar       varchar(80);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS flicenseno           varchar(15);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS flicenseno_ar        varchar(15);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS flicensecategory     varchar(60);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS flicensecategory_ar  varchar(60);

-- the user who modified a row: 30 characters, as in STOCK (Travel had 20, a user id can be 30)
ALTER TABLE dbo.tblbranch ALTER COLUMN fmuserid TYPE varchar(30);
