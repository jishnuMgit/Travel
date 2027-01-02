-- Ticket Sales: the date columns take their new names.
--
--   dbo.tblticketsales   fdate        -> frepdate     (Date)
--                        fbspdate     -> fissuedate   (BSP Date)
--                        ftraveldate  -> fcheckin     (Flight Date: the values are copied, ftraveldate is dropped)
--                        freturndate  -> fcheckout    (Return Date: the values are copied, freturndate is dropped)
--   dbo.tblticketsalesb  fdate        -> frepdate     (the date of the ticket, copied to each customer line)
--
-- fcheckin / fcheckout are there already in dbo.tblticketsales (empty). Run it once, then run sp_pageticketsales.sql and
-- sp_pageticketsalesb.sql (the procedures use the new names). Safe to run again (it does nothing when frepdate is there).

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'dbo' AND table_name = 'tblticketsales' AND column_name = 'frepdate') THEN
        ALTER TABLE dbo.tblticketsales RENAME COLUMN fdate TO frepdate;
        ALTER TABLE dbo.tblticketsales RENAME COLUMN fbspdate TO fissuedate;

        UPDATE dbo.tblticketsales
           SET fcheckin  = COALESCE(fcheckin, ftraveldate),
               fcheckout = COALESCE(fcheckout, freturndate);

        ALTER TABLE dbo.tblticketsales DROP COLUMN ftraveldate;
        ALTER TABLE dbo.tblticketsales DROP COLUMN freturndate;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                    WHERE table_schema = 'dbo' AND table_name = 'tblticketsalesb' AND column_name = 'frepdate') THEN
        ALTER TABLE dbo.tblticketsalesb RENAME COLUMN fdate TO frepdate;
    END IF;
END $$;
