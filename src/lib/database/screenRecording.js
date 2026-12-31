import prisma from "@src/lib/prisma";

/**
 * @typedef {object} ScreenRecordingRecord
 * @property {string} id
 * @property {string|null} userId
 * @property {string} path
 * @property {string|null} title
 * @property {string} mimeType
 * @property {number} sizeBytes
 * @property {number} durationMs
 * @property {'pending' | 'ready' | 'rejected'} status
 * @property {string|null} ipHash
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * Lists recordings owned by a user, or all of them for admins.
 * @param {{ userId: string, includeAll?: boolean }} options
 * @returns {Promise<ScreenRecordingRecord[]>}
 * @throws {Error} If database operation fails
 */
export const listScreenRecordings = async ({ userId, includeAll = false }) => {
  const where = includeAll ? {} : { userId };

  return await prisma.screenRecording.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { id: true, name: true, image: true },
      },
    },
  });
};

/**
 * @param {string} ipHash
 * @param {Date} since
 * @returns {Promise<number>}
 * @throws {Error} If database operation fails
 */
export const countRecentScreenRecordingsByIp = async (ipHash, since) => {
  return await prisma.screenRecording.count({
    where: { ipHash, createdAt: { gte: since } },
  });
};

/**
 * @param {string} id
 * @param {{ includeUser?: boolean }} [options]
 * @returns {Promise<(ScreenRecordingRecord & { user?: { id: string, name: string|null, image: string|null } | null }) | null>}
 * @throws {Error} If database operation fails
 */
export const getScreenRecordingById = async (
  id,
  { includeUser = false } = {},
) => {
  return await prisma.screenRecording.findUnique({
    where: { id },
    ...(includeUser
      ? {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        }
      : {}),
  });
};

/**
 * @param {object} data
 * @returns {Promise<ScreenRecordingRecord>}
 * @throws {Error} If database operation fails
 */
export const createScreenRecording = async (data) => {
  return await prisma.screenRecording.create({ data });
};

/**
 * @param {string} id
 * @param {{ status?: string, sizeBytes?: number, title?: string, userId?: string|null }} data
 * @returns {Promise<ScreenRecordingRecord>}
 * @throws {Error} If database operation fails
 */
export const updateScreenRecording = async (id, data) => {
  return await prisma.screenRecording.update({ where: { id }, data });
};

/**
 * @param {string} id
 * @returns {Promise<ScreenRecordingRecord>}
 * @throws {Error} If database operation fails
 */
export const deleteScreenRecording = async (id) => {
  return await prisma.screenRecording.delete({ where: { id } });
};
