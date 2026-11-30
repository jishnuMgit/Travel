-- Finance > Setup > Customer - the transaction tables that use a customer / supplier account (the search key fCSAccountID), for every company (copied from the STOCK project)
-- Safe to run again.

-- STOCK lists its own tables here; these are the Travel tables that hold a customer or a supplier account number.
-- The Customer screen refuses to change the Account ID of a customer that appears in any of them.
INSERT INTO dbo.tblstocksetupdeletion (fcoid, fsearchkey, ftblname, ffldname, fnote)
SELECT c.fcoid, 'fCSAccountID', v.ftblname, v.ffldname, v.fnote
FROM dbo.tblcompany c
CROSS JOIN (VALUES
    ('tblticketsalesb',        'fcustomerid',   'Ticket Sales: the customer of a line'),
    ('tblticketsales',         'fsupplierid',   'Ticket Sales: the supplier'),
    ('tblticketsales',         'fpaysupplierid','Ticket Sales: the supplier of the payment'),
    ('tblservicechargepolicy', 'fcustomerid',   'Service Charge Policy: the customer'),
    ('tblcustdivision',        'fcustomerid',   'Customer Division: the customer')
) AS v (ftblname, ffldname, fnote)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.tblstocksetupdeletion t
    WHERE t.fcoid = c.fcoid AND t.fsearchkey = 'fCSAccountID' AND t.ftblname = v.ftblname AND t.ffldname = v.ffldname
);
