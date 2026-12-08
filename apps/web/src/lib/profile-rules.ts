/*
 * Profile rules as pure functions; the form, the mock service and the API check the same ones.
 * Each check returns an error message, or null when the rule is met.
 */

export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const JOB_TITLE_MAX = 80;
export const BIO_MAX = 300;

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

const AVATAR_TYPE_ERROR = "Choose a JPG, PNG or WebP image.";
const AVATAR_SIZE_ERROR = "The photo can be at most 2 MB.";

export function checkName(name: string) {
  const length = name.trim().length;
  if (length === 0) return "Full name is required.";
  if (length < NAME_MIN) return `Full name must be at least ${NAME_MIN} characters.`;
  if (length > NAME_MAX) return `Full name must be at most ${NAME_MAX} characters.`;
  return null;
}

export function checkJobTitle(jobTitle: string) {
  return jobTitle.trim().length > JOB_TITLE_MAX
    ? `Job title must be at most ${JOB_TITLE_MAX} characters.`
    : null;
}

export function checkBio(bio: string) {
  return bio.trim().length > BIO_MAX ? `Bio can be at most ${BIO_MAX} characters.` : null;
}

function isAvatarType(type: string): boolean {
  return AVATAR_TYPES.some((allowed) => allowed === type);
}

/** A chosen file: JPG, PNG or WebP, at most 2 MB. */
export function checkAvatarFile(file: { type: string; size: number }) {
  if (!isAvatarType(file.type)) return AVATAR_TYPE_ERROR;
  if (file.size > AVATAR_MAX_BYTES) return AVATAR_SIZE_ERROR;
  return null;
}

/** A photo sent as a data URL (what the form uploads): the same type and size rules. */
export function checkAvatarDataUrl(dataUrl: string) {
  const match = /^data:([^;,]+);base64,(.*)$/.exec(dataUrl);
  if (!match) return AVATAR_TYPE_ERROR;
  const [, type, base64] = match;
  // Every 4 base64 characters hold 3 bytes; "=" at the end is padding.
  const size = Math.floor((base64.length * 3) / 4) - (base64.match(/=+$/)?.[0].length ?? 0);
  return checkAvatarFile({ type, size });
}
