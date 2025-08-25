//for pub/sub functions
const {join} = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  cacheDirectory: join(__dirname, 'node_modules', '.puppeteer_cache'),
};

//for http functions
// const {join} = require('path');

// /**
//  * @type {import("puppeteer").Configuration}
//  */
// module.exports = {
//   // Changes the cache location for Puppeteer.
//   cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
// };