import { Router, type IRouter } from "express";
import { db, branchesTable, marketingTable } from "@workspace/db";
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
      discCode: null,
      marketingName: null,
    });
    res.json(data);
    return;
  }

  // Check branch accounts
  const [branch] = await db
    .select()
    .from(branchesTable)
    .where(eq(branchesTable.username, body.username));
  if (branch && branch.password === body.password) {
    const data = AdminLoginResponse.parse({
      role: "branch",
      branchId: branch.id,
      branchName: branch.name,
      username: branch.username ?? body.username,
      discCode: null,
      marketingName: null,
    });
    res.json(data);
    return;
  }

  // Check marketing accounts
  const [mkt] = await db
    .select()
    .from(marketingTable)
    .where(eq(marketingTable.username, body.username));
  if (mkt && mkt.password === body.password) {
    const data = AdminLoginResponse.parse({
      role: "marketing",
      branchId: null,
      branchName: null,
      username: mkt.username,
      discCode: mkt.discCode,
      marketingName: mkt.name,
    });
    res.json(data);
    return;
  }

  res.status(401).json({ message: "Username atau password salah" });
});

export default router;
