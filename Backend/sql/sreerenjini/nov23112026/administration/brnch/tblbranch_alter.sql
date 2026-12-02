-- Administration (copied from the STOCK project) - table dbo.tblbranch (already in Travel): the columns the Branch procedure needs
-- Safe to run again.

-- the created user / date the procedure writes on a new branch
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fcuserid   varchar(30);
ALTER TABLE dbo.tblbranch ADD COLUMN IF NOT EXISTS fcuserdate timestamp;

-- Position No. may be left empty on the screen (as in STOCK)
ALTER TABLE dbo.tblbranch ALTER COLUMN fpositionno DROP NOT NULL;
