const DEVICE_ID_KEY = 'hunter_device_id';
const BOUND_LICENSES_KEY = 'hunter_bound_licenses';

export const OWNER_LICENSE_KEY = 'HNT-OWN-7741-GOLD';

export const USER_LICENSE_KEYS = [
  'HNT-XAU-1042-PRO',
  'HNT-XAU-2189-PRO',
  'HNT-XAU-3354-PRO',
  'HNT-XAU-4710-PRO',
  'HNT-XAU-5823-PRO',
  'HNT-XAU-6491-PRO',
  'HNT-XAU-7305-PRO',
  'HNT-XAU-8162-PRO',
  'HNT-XAU-9248-PRO',
  'HNT-XAU-9917-PRO',
] as const;

export const ALL_VALID_KEYS = new Set<string>([OWNER_LICENSE_KEY, ...USER_LICENSE_KEYS]);

export function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `AND-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export interface LicenseCheckResult {
  valid: boolean;
  message: string;
  deviceId: string;
  isOwner: boolean;
}

/**
 * Validates against the 11 issued keys and binds each key to 1 device.
 * Ready to mirror on your Hugging Face FastAPI backend with a JSON/SQLite store.
 */
export async function verifyAndBindLicense(rawKey: string): Promise<LicenseCheckResult> {
  const key = rawKey.trim().toUpperCase();
  const deviceId = getOrCreateDeviceId();

  if (!ALL_VALID_KEYS.has(key)) {
    return {
      valid: false,
      message: 'Invalid license key. Check your key and try again.',
      deviceId,
      isOwner: false,
    };
  }

  const stored = JSON.parse(localStorage.getItem(BOUND_LICENSES_KEY) || '{}') as Record<
    string,
    string
  >;

  const existingOwner = stored[key];
  if (existingOwner && existingOwner !== deviceId) {
    return {
      valid: false,
      message: 'This license key is already bound to another device.',
      deviceId,
      isOwner: false,
    };
  }

  stored[key] = deviceId;
  localStorage.setItem(BOUND_LICENSES_KEY, JSON.stringify(stored));

  return {
    valid: true,
    message: `Bound to device ${deviceId}`,
    deviceId,
    isOwner: key === OWNER_LICENSE_KEY,
  };
}
