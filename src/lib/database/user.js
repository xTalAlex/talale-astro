import prisma from "@src/lib/prisma";

/**
 * Returns the minimal user data used by admin assignment selects.
 * @returns {Promise<Array<{id: string, name: string, email: string, image: string|null}>>}
 * @throws {Error} If database operation fails
 */
export const listUsers = async () => {
  return await prisma.user.findMany({
    select: { id: true, name: true, email: true, image: true },
    orderBy: { name: "asc" },
  });
};

/**
 * @param {string} id
 * @returns {Promise<{id: string}|null>}
 * @throws {Error} If database operation fails
 */
export const getUserById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });
};
