-- User Login (Security > User Login, copied from the STOCK project) - the User Status and User Type lists
-- (the same rows as STOCK), for every company that has none. Safe to run again.

INSERT INTO dbo.tbluserparam (fcoid, fptype, fpid, fpname, fpnote, fpositionno)
SELECT c.fcoid, v.fptype, v.fpid, v.fpname, v.fpnote, v.fpositionno
FROM dbo.tblcompany c
CROSS JOIN (VALUES
    ('USERST', 'A',  'Active',          'USER STATUS', 1),
    ('USERST', 'I',  'Idle',            NULL,          2),
    ('USERTP', 'AU', 'Admin User',      'USER TYPE',   1),
    ('USERTP', 'RU', 'Restricted User', NULL,          2)
) AS v(fptype, fpid, fpname, fpnote, fpositionno)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.tbluserparam p
    WHERE p.fcoid = c.fcoid AND p.fptype = v.fptype AND p.fpid = v.fpid
);
