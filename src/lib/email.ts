/**
 * The email address never appears as plain text in the HTML. The build stores it reversed and
 * Base64-encoded; a script in the visitor's browser decodes it when they press the button.
 * This keeps the address away from harvesters that scan pages for addresses. It is not
 * encryption: anyone who reads the page's script can decode it, which is the point.
 */

const ADDRESS = /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/;

const reversed = (text: string): string => [...text].reverse().join('');

/** "name" and "example.com" → an encoded string without an @ in it. */
export function encodeAddress(user: string, domain: string): string {
  return btoa(reversed(`${user}@${domain}`));
}

/** The address from `encodeAddress`, or undefined if the text is not a valid encoded address. */
export function decodeAddress(encoded: string): string | undefined {
  let address: string;
  try {
    address = reversed(atob(encoded));
  } catch {
    return undefined;
  }
  return ADDRESS.test(address) ? address : undefined;
}
