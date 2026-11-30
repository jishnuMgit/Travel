-- Set Company Info - set the companies that have no status to Active ('A').
-- The company list of the screen (dbo.filllookupcompanyname, as in STOCK) shows only the Active companies; a company created in
-- Administration > Company gets 'A' already, company 01 of Travel was created without a status. Safe to run again.

UPDATE dbo.tblcompany
SET fcostatus = 'A'
WHERE fcostatus IS NULL;
