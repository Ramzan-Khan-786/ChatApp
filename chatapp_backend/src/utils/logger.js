const serializeError = (error) =>
  error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error;

const write = (level, message, metadata = {}) => {
  const safeMetadata = { ...metadata };
  for (const key of ['password', 'token', 'authorization', 'cookie', 'content', 'plaintext']) {
    delete safeMetadata[key];
  }
  if (safeMetadata.error instanceof Error) safeMetadata.error = serializeError(safeMetadata.error);
  const line = JSON.stringify({ timestamp: new Date().toISOString(), level, message, ...safeMetadata });
  (level === 'error' ? console.error : console.log)(line);
};

export const logger = {
  info: (message, metadata) => write('info', message, metadata),
  warn: (message, metadata) => write('warn', message, metadata),
  error: (message, metadata) => write('error', message, metadata),
};

export default logger;
