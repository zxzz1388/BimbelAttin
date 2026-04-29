import { Router, type IRouter } from "express";
import { db, branchesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AdminLoginBody, AdminLoginResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const SUPER_USERNAME = "admin";
const SUPER_PASSWORD = "admin123";

router.post("/auth/login", async (req, res) => {
  const body = AdminLoginBody.parse(req.body);
  if (body.username === SUPER_USERNAME && body.password === SUPER_PASSWORD) {
    const data = AdminLoginResponse.parse({
      role: "super",
      branchId: null,
      branchName: null,
      username: SUPER_USERNAME,
    });
    res.json(data);
    return;
  }
  const [branch] = await db
    .select()
    .from(branchesTable)
    .where(eq(branchesTable.username, body.username));
  if (!branch || branch.password !== body.password) {
    res.status(401).json({ message: "Username atau password salah" });
    return;
  }
  const data = AdminLoginResponse.parse({
    role: "branch",
    branchId: branch.id,
    branchName: branch.name,
    username: branch.username ?? body.username,
  });
  res.json(data);
});

export default router;
