-- Administration (copied from the STOCK project) - Year Closing Method rows (tblfinparam, type YC), for every company that has none
-- Safe to run again.

INSERT INTO dbo.tblfinparam (fcoid, fptype, fpid, fpname, fpositionno)
SELECT c.fcoid, 'YC', v.fpid, v.fpname, v.fpositionno
FROM dbo.tblcompany c
CROSS JOIN (VALUES ('C', 'Companywise', 1), ('B', 'Branchwise', 2)) AS v(fpid, fpname, fpositionno)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.tblfinparam f WHERE f.fcoid = c.fcoid AND f.fptype = 'YC' AND f.fpid = v.fpid
);
