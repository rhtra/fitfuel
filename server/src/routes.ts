import { Router } from "express";
import { z } from "zod";
import { pool } from "./db/pool";
const router = Router();

router.get("/coaches", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id,name,title,bio,specialties,experience_years AS "experienceYears",rating::float,hourly_rate AS "hourlyRate",image_url AS "imageUrl" FROM coaches WHERE is_active=true ORDER BY rating DESC`
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

router.get("/coaches/:id", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id,name,title,bio,specialties,experience_years AS \"experienceYears\",rating::float,hourly_rate AS \"hourlyRate\",image_url AS \"imageUrl\" FROM coaches WHERE id=$1 AND is_active=true`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Coach not found" });
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
});

router.post("/workout-plans/recommend", async (req, res, next) => {
  try {
    const schema = z.object({
      goal: z.enum(["muscle", "fat_loss", "fitness"]),
      level: z.enum(["beginner", "intermediate", "advanced"]),
      daysPerWeek: z.number().int().min(2).max(6),
      equipment: z.string().default("full gym"),
      excludePlanIds: z.array(z.string().uuid()).default([]),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: "Invalid recommendation options" });
    const v = parsed.data;
    const { rows } = await pool.query(
      `SELECT id, name, goal, level,
                days_per_week AS "daysPerWeek",
                description, schedule
         FROM workout_plans
         WHERE id != ALL($5::uuid[])
         ORDER BY
           (goal = $1) DESC,
           (level = $2) DESC,
           (days_per_week = $3) DESC,
           (equipment = $4) DESC
         LIMIT 1`,
      [v.goal, v.level, v.daysPerWeek, v.equipment, v.excludePlanIds]
    );
    if (!rows[0]) return res.status(404).json({ error: "No plans available" });
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
});

const bookingSchema = z.object({
  coachId: z.string().uuid(),
  memberName: z.string().trim().min(2).max(120),
  email: z.string().email(),
  sessionDate: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/),
  sessionTime: z.string().regex(/^([01]\\d|2[0-3]):[0-5]\\d$/),
  sessionType: z.enum([
    "Personal training",
    "Nutrition coaching",
    "Online consultation",
  ]),
  notes: z.string().max(2000).optional().default(""),
});
router.post("/bookings", async (req, res, next) => {
  const p = bookingSchema.safeParse(req.body);
  if (!p.success)
    return res
      .status(400)
      .json({ error: "Invalid booking details", details: p.error.flatten() });
  try {
    const v = p.data;
    const coach = await pool.query(
      "SELECT id FROM coaches WHERE id=$1 AND is_active=true",
      [v.coachId]
    );
    if (!coach.rowCount)
      return res.status(404).json({ error: "Coach not found" });
    const { rows } = await pool.query(
      `INSERT INTO coaching_bookings(coach_id,member_name,email,session_date,session_time,session_type,notes) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,status`,
      [
        v.coachId,
        v.memberName,
        v.email.toLowerCase(),
        v.sessionDate,
        v.sessionTime,
        v.sessionType,
        v.notes,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (e: any) {
    if (e?.code === "23505")
      return res.status(409).json({
        error: "That coach is already booked for this date and time.",
      });
    next(e);
  }
});

router.get("/bookings", async (req, res, next) => {
  const email = String(req.query.email ?? "").toLowerCase();
  if (!email.includes("@"))
    return res
      .status(400)
      .json({ error: "Valid email query parameter required" });
  try {
    const { rows } = await pool.query(
      `SELECT b.id,c.name AS "coachName",b.member_name AS "memberName",b.email,b.session_date AS "sessionDate",to_char(b.session_time,'HH24:MI') AS "sessionTime",b.session_type AS "sessionType",b.notes,b.status FROM coaching_bookings b JOIN coaches c ON c.id=b.coach_id WHERE b.email=$1 ORDER BY b.session_date DESC`,
      [email]
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});
export default router;
