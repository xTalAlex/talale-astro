import prisma from "@src/lib/prisma";

/**
 * @throws {Error} If database operation fails
 */
export const getRankings = async () => {
  const rankings = await prisma.ranking.findMany({
    take: 10,
    orderBy: [{ streakRecord: "desc" }, { curStreak: "desc" }],
    include: { user: { select: { name: true } } },
  });

  return rankings.map((r) => ({
    id: r.userId,
    name: r.user.name,
    streakRecord: r.streakRecord,
    curStreak: r.curStreak,
    updatedAt: r.updatedAt,
  }));
};

/**
 * @param {string} userId
 * @param {{ victory: boolean }} rankingData
 * @returns {Promise<{created: boolean, userId: string, curStreak: number, streakRecord: number}>}
 * @throws {Error} If database operation fails
 */
export const upsertRanking = async (userId, rankingData) => {
  return await prisma.$transaction(async (tx) => {
    const existing = await tx.ranking.findUnique({ where: { userId } });
    let created = false;
    let curStreak = 0;
    let streakRecord = 0;

    if (!existing) {
      created = true;
      curStreak = rankingData.victory ? 1 : 0;
      streakRecord = rankingData.victory ? 1 : 0;
      await tx.ranking.create({ data: { userId, curStreak, streakRecord } });
    } else {
      curStreak = rankingData.victory ? existing.curStreak + 1 : 0;
      streakRecord = Math.max(existing.streakRecord, curStreak);
      await tx.ranking.update({
        where: { userId },
        data: { curStreak, streakRecord },
      });
    }

    return { created, userId, curStreak, streakRecord };
  });
};
