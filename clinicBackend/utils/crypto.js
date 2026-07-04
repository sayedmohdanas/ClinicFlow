const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // GCM standard IV length is 12 bytes
const SALT = "clinicflow_crypto_salt_2026"; // static salt for key derivation

// Derive a secure 256-bit key from the secret env variable
const getEncryptionKey = () => {
  const secret = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET || "default_clinic_flow_secret_key_change_in_prod";
  return crypto.scryptSync(secret, SALT, 32);
};

/**
 * Encrypt a text string using AES-256-GCM.
 * Output format: iv_hex:auth_tag_hex:encrypted_hex
 * @param {string} text - Plain text to encrypt
 * @returns {string} Encrypted text in colon-separated format
 */
const encrypt = (text) => {
  if (!text) return null;
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag().toString("hex");
  
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
};

/**
 * Decrypt an AES-256-GCM encrypted string.
 * Input format: iv_hex:auth_tag_hex:encrypted_hex
 * @param {string} encryptedText - Encrypted string
 * @returns {string} Plain text string
 */
const decrypt = (encryptedText) => {
  if (!encryptedText) return null;
  
  const parts = encryptedText.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted format. Expected iv:authTag:ciphertext");
  }
  
  const iv = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");
  const ciphertext = parts[2];
  
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(ciphertext, "hex", "utf8");
  decrypted += decipher.final("utf8");
  
  return decrypted;
};

module.exports = {
  encrypt,
  decrypt,
};
