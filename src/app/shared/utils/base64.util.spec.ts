import { encode, decode, isValidBase64 } from './base64.util';

describe('Base64 Utilities', () => {
  describe('encode', () => {
    it('should encode a simple string to Base64', () => {
      const input = 'Hello World';
      const result = encode(input);
      expect(result).toBe('SGVsbG8gV29ybGQ=');
    });

    it('should encode an empty string to empty string', () => {
      const result = encode('');
      expect(result).toBe('');
    });

    it('should encode special characters correctly', () => {
      const input = '@var1 => "test";';
      const result = encode(input);
      const decoded = decode(result);
      expect(decoded).toBe(input);
    });

    it('should encode multi-line text correctly', () => {
      const input = 'Line 1\nLine 2\nLine 3';
      const result = encode(input);
      const decoded = decode(result);
      expect(decoded).toBe(input);
    });

    it('should handle Unicode characters', () => {
      const input = 'Hello 世界 🌍';
      const result = encode(input);
      const decoded = decode(result);
      expect(decoded).toBe(input);
    });

    it('should handle Qik script syntax', () => {
      const input = '@className => "User";\n@namespace => "MyApp.Models";';
      const result = encode(input);
      const decoded = decode(result);
      expect(decoded).toBe(input);
    });
  });

  describe('decode', () => {
    it('should decode a Base64 string to plain text', () => {
      const input = 'SGVsbG8gV29ybGQ=';
      const result = decode(input);
      expect(result).toBe('Hello World');
    });

    it('should decode an empty string to empty string', () => {
      const result = decode('');
      expect(result).toBe('');
    });

    it('should decode complex Base64 strings', () => {
      const original = '@var1 => "test value";';
      const encoded = encode(original);
      const decoded = decode(encoded);
      expect(decoded).toBe(original);
    });

    it('should throw error for invalid Base64', () => {
      const invalidBase64 = 'Not valid Base64!!!';
      expect(() => decode(invalidBase64)).toThrowError('Failed to decode Base64 text');
    });

    it('should handle markdown content', () => {
      const markdown = '# Heading\n\nThis is a paragraph with **bold** and *italic* text.';
      const encoded = encode(markdown);
      const decoded = decode(encoded);
      expect(decoded).toBe(markdown);
    });
  });

  describe('isValidBase64', () => {
    it('should return true for valid Base64', () => {
      const validBase64 = 'SGVsbG8gV29ybGQ=';
      expect(isValidBase64(validBase64)).toBe(true);
    });

    it('should return false for invalid Base64', () => {
      const invalidBase64 = 'Not valid!!!';
      expect(isValidBase64(invalidBase64)).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isValidBase64('')).toBe(false);
    });

    it('should return false for malformed Base64', () => {
      const malformedBase64 = 'SGVsbG8'; // Missing padding
      // Note: isValidBase64 uses btoa(atob(str)) === str check
      // which will fail for strings without proper padding
      expect(isValidBase64(malformedBase64)).toBe(false);
    });
  });

  describe('roundtrip encoding/decoding', () => {
    it('should maintain data integrity through encode-decode cycle', () => {
      const testCases = [
        'Simple text',
        '@var => "value";',
        '# Markdown Title\n\nParagraph with @{placeholder}',
        'Special chars: !@#$%^&*()',
        'Multi\nLine\nText',
        'Unicode: 你好 مرحبا שלום',
        ''
      ];

      testCases.forEach(testCase => {
        const encoded = encode(testCase);
        const decoded = decode(encoded);
        expect(decoded).toBe(testCase);
      });
    });
  });
});
