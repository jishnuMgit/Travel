import pool from "../../DB/db";
import type { Request, Response } from "express";
export const getIataCombo = async (req:Request,res:Response) => {

    const {PstrCOID}=req.body
  try {
    const query = `
      SELECT *
      FROM dbo.filliatacombo($1);
    `;

    const result = await pool.query(query, [PstrCOID]);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error fetching IATA combo:", error);
    throw error;
  }
};