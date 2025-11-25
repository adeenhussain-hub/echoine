const moment = require('moment');

function formatMessage(username, msg) {
  console.log('DEBUG----> username:', username);

  // username[0].toUpperCase();
  const profileName = username[0].toUpperCase();
  const time = moment().format('h:mm A');
  return { profileName, username, msg, time };
}

module.exports = formatMessage;
