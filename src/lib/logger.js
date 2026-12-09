export const logger = {
  info(message, data) {
    console.log(JSON.stringify({ level: 'info', time: new Date().toISOString(), message, data }));
  },
  error(message, data) {
    console.error(JSON.stringify({ level: 'error', time: new Date().toISOString(), message, data }));
  },
};
