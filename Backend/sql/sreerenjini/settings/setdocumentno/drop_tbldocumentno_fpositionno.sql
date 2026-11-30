-- Set Document No.: the Position No. is removed. Run sp_pagesetdocumentno.sql FIRST (it listed the rules by fpositionno).
-- The column held a number of the order of the rows; nothing else in Travel reads it.

ALTER TABLE dbo.tbldocumentno DROP COLUMN IF EXISTS fpositionno;
