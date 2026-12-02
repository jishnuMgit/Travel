-- Set Chart Of Account - the Parameter list rows (the same as STOCK) for company 01, only the rows that are not there yet (copied from the STOCK project)
-- Safe to run again.

INSERT INTO dbo.tblfinsetup (fcoid, ftype, fname, fpositionno)
SELECT v.fcoid, v.ftype, v.fname, v.fpositionno
FROM (VALUES
    ('01', 'CASH', 'CASH',                   1),
    ('01', 'BANK', 'BANK',                   2),
    ('01', 'A/R',  'Accounts Receivable',    3),
    ('01', 'A/P',  'Account Payable',        4),
    ('01', 'F/A',  'Fixed Asset',            7),
    ('01', 'A/S',  'Asset Supplier',         8),
    ('01', 'A/D',  'Asset Depreciation',     9),
    ('01', 'D/E',  'Depreciation Expense',  10),
    ('01', 'AS/R', 'Asset Sold Revenue',    11),
    ('01', 'RP&L', 'Retained Profit/(Loss)',91),
    ('01', 'P&L',  'Profit & (Loss)',       92)
) AS v (fcoid, ftype, fname, fpositionno)
WHERE EXISTS (SELECT 1 FROM dbo.tblcompany c WHERE c.fcoid = v.fcoid)
  AND NOT EXISTS (SELECT 1 FROM dbo.tblfinsetup t WHERE t.fcoid = v.fcoid AND t.ftype = v.ftype);
