import { Router, type IRouter } from "express";
import { db, branchesTable, marketingTable, siteConfigTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { AdminLoginBody, AdminLoginResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const DEFAULT_SUPER_USERNAME = "admin";
const DEFAULT_SUPER_PASSWORD = "admin123";

async function getSuperCredentials(): Promise<{ username: string; password: string }> {
  const rows = await db
    .select()
    .from(siteConfigTable)
    .where(inArray(siteConfigTable.key, ["super_username", "super_password"]));
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    username: map.get("super_username") ?? DEFAULT_SUPER_USERNAME,
    password: map.get("super_password") ?? DEFAULT_SUPER_PASSWORD,
  };
}

router.post("/auth/login", async (req, res) => {
  const body = AdminLoginBody.parse(req.body);

  const superCreds = await getSuperCredentials();
  if (body.username === superCreds.username && body.password === superCreds.password) {
    const data = AdminLoginResponse.parse({
      role: "super",
      branchId: null,
      branchName: null,
      username: superCreds.username,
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
