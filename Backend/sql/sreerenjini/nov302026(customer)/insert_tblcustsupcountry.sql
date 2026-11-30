-- Finance > Setup > Customer - the countries of company 01 (the same as STOCK; the test texts 12 / sfsd / usa in the Arabic name are left empty) (copied from the STOCK project)
-- Safe to run again.

INSERT INTO dbo.tblcustsupcountry (fcoid, fcountryid, fcountryname, fcountryname_a, fuserid, fpositionno)
SELECT v.fcoid, v.fcountryid, v.fcountryname, v.fcountryname_a, v.fuserid, v.fpositionno
FROM (VALUES
    ('01', 'SA', 'SAUDI ARABIA', 'المملكة العربية السعودية', 'ADMIN', 1::smallint),
    ('01', 'BH', 'BAHRAIN', 'البحرين', 'ADMIN', 2::smallint),
    ('01', 'IN', 'INDIA', NULL, 'ADMIN', 3::smallint),
    ('01', 'ER', 'EURO', NULL, 'ADMIN', 3::smallint),
    ('01', 'US', 'USA', NULL, 'ADMIN', 4::smallint),
    ('01', 'EG', 'EGYPT', NULL, 'ADMIN', 5::smallint),
    ('01', 'EM', 'UAE', NULL, 'ADMIN', 6::smallint),
    ('01', 'KU', 'KUWAIT', NULL, 'ADMIN', 7::smallint),
    ('01', 'UK', 'UNITED KINGDOM', NULL, 'ADMIN', 8::smallint),
    ('01', 'EP', 'EUROPIAN GROUP', NULL, 'ADMIN', 9::smallint)
) AS v (fcoid, fcountryid, fcountryname, fcountryname_a, fuserid, fpositionno)
WHERE EXISTS (SELECT 1 FROM dbo.tblcompany c WHERE c.fcoid = v.fcoid)
ON CONFLICT (fcoid, fcountryid) DO NOTHING;
