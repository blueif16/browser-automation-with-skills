import { chromium } from 'playwright';
import { getProfile, buildCdpUrl } from './profile-manager.js';
import { generateFingerprintScript } from './fingerprint.js';

export const activeSessions = new Map(); # 存储活跃的浏览器会话

export async function startBrowserProfile(profileId) { # 启动指定 profile 的浏览器
  if (activeSessions.has(profileId)) {
    throw new Error(`Profile ${profileId} is already active`);
  }

  const profile = await getProfile(profileId);
  const cdpUrl = buildCdpUrl(profile);

  console.log(`Connecting to: ${cdpUrl.substring(0, 50)}...`);
  const browser = await chromium.connectOverCDP(cdpUrl);

  const context = browser.contexts()[0];
  await context.addInitScript({ # 注入指纹脚本
    content: generateFingerprintScript(profile.fingerprint)
  });

  activeSessions.set(profileId, { # 保存会话信息
    profileId,
    profile,
    browser,
    context,
    cdpUrl: cdpUrl.replace('ws://', 'http://').replace('wss://', 'https://'),
    startTime: Date.now()
  });

  return {
    profileId,
    cdpUrl: cdpUrl.replace('ws://', 'http://').replace('wss://', 'https://'),
    fingerprint: {
      userAgent: profile.fingerprint.userAgent,
      timezone: profile.fingerprint.timezone,
      language: profile.fingerprint.language
    }
  };
}

export async function closeBrowserProfile(profileId) { # 关闭浏览器会话
  const session = activeSessions.get(profileId);

  if (!session) {
    throw new Error(`Profile ${profileId} is not active`);
  }

  await session.browser.close();
  activeSessions.delete(profileId);

  return {
    profileId,
    message: 'Browser closed successfully',
    duration: Date.now() - session.startTime
  };
}

export function getActiveSession(profileId) { # 获取活跃会话信息
  const session = activeSessions.get(profileId);

  if (!session) {
    throw new Error(`Profile ${profileId} is not active`);
  }

  return {
    profileId: session.profileId,
    cdpUrl: session.cdpUrl,
    uptime: Date.now() - session.startTime,
    profile: {
      name: session.profile.name,
      timezone: session.profile.fingerprint.timezone
    }
  };
}
