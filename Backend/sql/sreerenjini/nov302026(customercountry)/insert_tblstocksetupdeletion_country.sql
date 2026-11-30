-- Finance > Setup > Customer/Supplier Country - the tables that use a country (the search key fCountryID), for every company (copied from the STOCK project)
-- Safe to run again.

-- A country cannot be deleted when a customer or a supplier uses it.
INSERT INTO dbo.tblstocksetupdeletion (fcoid, fsearchkey, ftblname, ffldname, fnote)
SELECT c.fcoid, 'fCountryID', 'tblaccountcs', 'fcountryid', 'Customer / Supplier: the country'
FROM dbo.tblcompany c
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.tblstocksetupdeletion t
    WHERE t.fcoid = c.fcoid AND t.fsearchkey = 'fCountryID' AND t.ftblname = 'tblaccountcs' AND t.ffldname = 'fcountryid'
);
