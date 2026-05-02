// src/utils/logger.js

module.exports = {
  info: (data) => {
    console.log(JSON.stringify({
      level: 'info',
      timestamp: new Date().toISOString(),
      ...data
    }));
  },

  error: (data) => {
    console.error(JSON.stringify({
      level: 'error',
      timestamp: new Date().toISOString(),
      ...data
    }));
  }
};