-- Finance > Setup > Customer - table dbo.tblaccountcs (already in Travel): the column of the STOCK table that Travel does not have (copied from the STOCK project)
-- Safe to run again.

-- Travel's tblaccountcs has fstreetname_a (the Arabic street name); the Customer procedure of STOCK uses fstreetname_ar. It is added next to it.
ALTER TABLE dbo.tblaccountcs ADD COLUMN IF NOT EXISTS fstreetname_ar varchar(40);
