const bcrypt = require('bcryptjs');

// Generate hash for admin123
const password = 'admin123';
const hash = bcrypt.hashSync(password, 10);
console.log('Password hash for admin123:', hash);

// Verify the hash matches
const isValid = bcrypt.compareSync('admin123', '$2a$10$iprbaQLbXPgLHjgVx3RJwex2kvJ5oyIXMXsCRkz9yanhfLDU17ePO');
console.log('Current hash is valid for admin123:', isValid);
