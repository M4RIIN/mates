export const maxPhotoBytes = 4 * 1024 * 1024;

const signatures: { contentType: string; matches: (bytes: Uint8Array) => boolean }[] = [
  { contentType: "image/jpeg", matches: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { contentType: "image/png", matches: (bytes) => [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value) },
  { contentType: "image/webp", matches: (bytes) => ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP" }
];

function ascii(bytes: Uint8Array, from: number, to: number): string {
  return String.fromCharCode(...bytes.slice(from, to));
}

export function detectImageType(bytes: Uint8Array): string | null {
  return signatures.find((signature) => signature.matches(bytes))?.contentType ?? null;
}
