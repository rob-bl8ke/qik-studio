/**
 * Base64 encoding and decoding utilities
 * Used for encoding/decoding Qik scripts and fragment content
 */

/**
 * Encodes a string to Base64
 * @param text Plain text string to encode
 * @returns Base64-encoded string
 */
export function encode(text: string): string {
  if (!text) {
    return '';
  }
  try {
    // Use btoa for browser-based encoding
    return btoa(unescape(encodeURIComponent(text)));
  } catch (error) {
    console.error('Base64 encoding error:', error);
    throw new Error('Failed to encode text to Base64');
  }
}

/**
 * Decodes a Base64 string to plain text
 * @param base64 Base64-encoded string
 * @returns Decoded plain text string
 */
export function decode(base64: string): string {
  if (!base64) {
    return '';
  }
  try {
    // Use atob for browser-based decoding
    return decodeURIComponent(escape(atob(base64)));
  } catch (error) {
    console.error('Base64 decoding error:', error);
    throw new Error('Failed to decode Base64 text');
  }
}

/**
 * Checks if a string is valid Base64
 * @param str String to validate
 * @returns True if valid Base64, false otherwise
 */
export function isValidBase64(str: string): boolean {
  if (!str || str.length === 0) {
    return false;
  }
  try {
    return btoa(atob(str)) === str;
  } catch (error) {
    return false;
  }
}
