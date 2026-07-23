const bcrypt = require('bcrypt');

async function hashSecret(value) {
  const saltRounds = 12;
  return bcrypt.hash(value, saltRounds);
}

async function compareSecret(value, hashedValue) {
  return bcrypt.compare(value, hashedValue);
}

function maskCodeValue(value) {
  if (!value || value.length <= 4) return value || '';
  return `****${value.slice(-4)}`;
}

module.exports = {
  hashSecret,
  compareSecret,
  maskCodeValue,
};
