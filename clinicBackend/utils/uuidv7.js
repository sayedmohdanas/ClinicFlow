/**
 * Generates a standard UUID v7 (time-ordered UUID).
 * Format: 8-4-4-4-12 hex representation (128 bits total).
 * - 48-bit timestamp (unixtime in milliseconds)
 * - 4-bit version (0111 = 7)
 * - 12-bit random (rand_a)
 * - 2-bit variant (10 = RFC 9562/4122 variant 1/2)
 * - 62-bit random (rand_b)
 * 
 * @returns {string} The generated UUIDv7 string.
 */
function uuidv7() {
  const now = Date.now();
  
  // 48-bit timestamp in hex (12 hex characters)
  const ts = now.toString(16).padStart(12, '0');
  
  // 12-bit random for rand_a (3 hex characters)
  const rand_a = Math.floor(Math.random() * 0x1000).toString(16).padStart(3, '0');
  
  // 16-bit field for rand_b_1:
  // variant is 2 bits: 10 xx_xxxx_xxxx_xxxx (in binary, top two bits are 1 and 0).
  // Thus we generate 14 bits of randomness and bitwise OR with 0x8000.
  const rand_b_1 = (Math.floor(Math.random() * 0x4000) | 0x8000).toString(16).padStart(4, '0');
  
  // 48 bits of remaining randomness for rand_b_2 (12 hex characters)
  const rand_b_2 = Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
  const rand_b_3 = Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
  
  return `${ts.slice(0, 8)}-${ts.slice(8, 12)}-7${rand_a}-${rand_b_1}-${rand_b_2}${rand_b_3}`;
}

module.exports = { uuidv7 };
