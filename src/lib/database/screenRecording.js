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
 * @param {object} data
 * @returns {Promise<ScreenRecordingRecord>}
 * @throws {Error} If database operation fails
 */
export const createScreenRecording = async (data) => {
  return await prisma.screenRecording.create({ data });
};

/**
 * @param {string} id
 * @returns {Promise<ScreenRecordingRecord|null>}
 * @throws {Error} If database operation fails
 */
export const getScreenRecordingById = async (id) => {
  return await prisma.screenRecording.findUnique({ where: { id } });
};

/**
 * @param {string} id
 * @param {{ status: string, sizeBytes?: number }} data
 * @returns {Promise<ScreenRecordingRecord>}
 * @throws {Error} If database operation fails
 */
export const updateScreenRecordingStatus = async (id, data) => {
  return await prisma.screenRecording.update({
    where: { id },
    data,
  });
};
