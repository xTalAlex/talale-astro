export const envMock = {
  getSecret: (key: string) => process.env[key],
};
