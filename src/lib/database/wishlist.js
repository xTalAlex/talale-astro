import prisma from "@src/lib/prisma";

/**
 * @param {string} userId
 * @throws {Error} If database operation fails
 */
export const getUserWishlist = async (userId) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { addedAt: "asc" },
  });

  return {
    items: items.map((item) => ({
      id: item.itemId,
      name: item.name,
      imgSrc: item.imgSrc,
      releaseDate: item.releaseDate,
      addedAt: item.addedAt,
    })),
    updatedAt: items.at(-1)?.addedAt ?? new Date(),
  };
};

/**
 * @param {string} userId
 * @param {{ items: Array<{id: string|number}>, updatedAt: number|null }} wishlistData
 * @throws {Error} If database operation fails
 */
export const updateUserWishlist = async (userId, wishlistData) => {
  await prisma.$transaction(async (tx) => {
    await tx.wishlistItem.deleteMany({ where: { userId } });

    if (wishlistData.items.length) {
      await tx.wishlistItem.createMany({
        data: wishlistData.items.map((item) => ({
          userId,
          itemId: String(item.id),
          name: item.name ?? null,
          imgSrc: item.imgSrc ?? null,
          releaseDate: item.releaseDate ?? null,
        })),
      });
    }
  });
};
