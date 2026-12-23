import { PrismaPg } from "@prisma/adapter-pg";
import { getSecret } from "astro:env/server";

import { PrismaClient } from "../../prisma/generated/client";

const connectionString = getSecret("DATABASE_URL");
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export default prisma;
