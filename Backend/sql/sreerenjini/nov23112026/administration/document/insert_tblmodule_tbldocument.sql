-- Administration (copied from the STOCK project) - the Finance module and its documents for company 01 (rows only when missing)
-- Safe to run again.

INSERT INTO dbo.tblmodule (fcoid, fmoduleid, fmodulename, fpositionno)
SELECT '01', 'FIN', 'Finance', 2
WHERE EXISTS (SELECT 1 FROM dbo.tblcompany WHERE fcoid = '01')
ON CONFLICT (fcoid, fmoduleid) DO NOTHING;

INSERT INTO dbo.tbldocument (fcoid, fmoduleid, fdoctype, fdocname, ftobepost, fpositionno)
SELECT '01', 'FIN', v.fdoctype, v.fdocname, true, v.fpositionno
FROM (VALUES
    ('BR',   'Bank Receipt',     21),
    ('CR',   'Cash Receipt',     22),
    ('BP',   'Bank Payment',     23),
    ('CP',   'Cash Payment',     24),
    ('JV',   'Journal',          25),
    ('DN',   'Debit Note',       26),
    ('CN',   'Credit Note',      27),
    ('SINV', 'Supplier Invoice', 28)
) AS v(fdoctype, fdocname, fpositionno)
WHERE EXISTS (SELECT 1 FROM dbo.tblcompany WHERE fcoid = '01')
ON CONFLICT (fcoid, fdoctype) DO NOTHING;
