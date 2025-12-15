import fs from 'fs/promises';
import { CONFIG } from './config.js';

export async function loadProfiles() {
  try {
    const data = await fs.readFile(CONFIG.profilesPath, 'utf-8');
    const config = JSON.parse(data);
    return config.profiles.filter(p => p.active);
  } catch (error) {
    console.error('Error loading profiles:', error);
    return [];
  }
}

export async function getProfile(profileId) {
  const profiles = await loadProfiles();
  const profile = profiles.find(p => p.id === profileId);
  if (!profile) {
    throw new Error(`Profile ${profileId} not found`);
  }
  return profile;
}

export function buildCdpUrl(profile) {
  const url = new URL(CONFIG.browserlessUrl);
  url.searchParams.set('token', CONFIG.browserlessToken);

  const launchConfig = {
    stealth: true,
    args: [
      `--user-agent=${profile.fingerprint.userAgent}`,
      `--window-size=${profile.fingerprint.viewport.width},${profile.fingerprint.viewport.height}`,
      `--lang=${profile.fingerprint.language.split(',')[0]}`,
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process'
    ],
    ignoreDefaultArgs: [
      '--enable-automation',
      '--enable-blink-features=AutomationControlled'
    ]
  };

  if (profile.proxy && profile.proxy.enabled) {
    launchConfig.args.push(`--proxy-server=${profile.proxy.server}`);
  }

  launchConfig.env = { TZ: profile.fingerprint.timezone };

  url.searchParams.set('launch', JSON.stringify(launchConfig));

  return url.toString().replace('http://', 'ws://').replace('https://', 'wss://');
}
