# 📋 Browserless + MCP 自动化系统完整 PRD

---

## 🎯 实施进度检查清单

**最后更新**: 2025-12-13 22:25
**当前阶段**: Phase 2-4 之间
**Browserless 状态**: ✅ 运行中 (Chrome 141.0.7390.37)

### Phase 1: 环境准备 ✅

- [x] Docker 安装验证 (v28.3.3)
- [x] Docker Compose 安装验证 (v2.39.1)
- [x] Node.js 环境验证 (v23.11.1)
- [x] 创建项目目录结构

### Phase 2: Browserless 部署 ✅

- [x] 创建 docker-compose.yml 配置文件
- [x] 创建 .env 环境变量文件
- [x] 配置 BROWSERLESS_TOKEN
- [x] 启动 Browserless Docker 容器
- [x] 验证服务运行状态
- [x] 验证 API 可访问性 (http://localhost:3000)
- [x] 更新 docker-compose.yml（修复过时环境变量）
- [ ] 重启服务应用新配置

**当前配置**:
- 容器名称: `browserless`
- 端口映射: `3000:3000`
- Chrome 版本: `141.0.7390.37`
- Token: 已配置 ✓

### Phase 3: 指纹配置管理 ✅

- [x] profiles/profiles.json 文件存在 (1.2KB)
- [x] 指纹配置包含多个 profile
- [ ] 验证指纹配置完整性和有效性
- [ ] 创建指纹生成工具（可选）

### Phase 4: Custom MCP Server 实现 ⏳

**文件完整性检查**:
- [x] mcp-server/package.json 存在 ✓
- [x] mcp-server/server.js 存在 (4.5KB) ✓
- [x] mcp-server/config.js 存在 (560B) ✓
- [x] mcp-server/fingerprint.js 存在 (1.5KB) ✓
- [x] mcp-server/profile-manager.js 存在 (1.9KB) ✓
- [x] mcp-server/browser-controller.js 存在 (2.2KB) ✓

**待完成任务**:
- [ ] 安装 npm 依赖 (`npm install`)
- [ ] 测试 MCP Server 运行
- [ ] 验证工具定义完整性

**依赖包**:
- `@modelcontextprotocol/sdk`: ^1.0.0
- `playwright`: ^1.48.0
- `dotenv`: ^16.4.5

### Phase 5: Claude Code 集成 ⏳

- [ ] 配置 Claude Code MCP Server
- [ ] 测试 `list_profiles` 工具
- [ ] 测试 `start_profile` 工具
- [ ] 测试 `get_cdp_endpoint` 工具
- [ ] 测试 `close_profile` 工具
- [ ] 验证端到端连接

### Phase 6-10: 后续阶段 ⏸️

- [ ] Phase 6: Reddit 自动化实现
- [ ] Phase 7: 监控和管理
- [ ] Phase 8: 测试和验证
- [ ] Phase 9: 性能优化
- [ ] Phase 10: 安全和最佳实践

### 🚀 下一步行动

1. **立即执行**: 安装 MCP Server 依赖
   ```bash
   cd mcp-server && npm install
   ```

2. **测试 MCP Server**: 验证服务可以启动
   ```bash
   npm start
   ```

3. **配置 Claude Code**: 添加 MCP Server 到 Claude Code
   ```bash
   claude mcp add browserless-automation -- node /path/to/mcp-server/server.js
   ```

4. **重启 Browserless**: 应用新的 docker-compose.yml 配置
   ```bash
   docker compose restart browserless
   ```

### ⚠️ 已知问题

- ✅ ~~docker-compose.yml 使用过时的环境变量~~ (已修复)
- ✅ ~~version: '3.8' 已过时~~ (已删除)
- ⏳ MCP Server 依赖未安装 (node_modules 缺失)

---

## 🎯 项目概述

**项目名称**: Browserless Reddit 自动化系统  
**技术栈**: Browserless (Docker) + Custom MCP Server + Chrome DevTools MCP + Claude Code  
**部署环境**: 服务器 (无 GUI)  
**目标**: 完全代码化的指纹浏览器自动化，实现 Reddit 点赞、评论、浏览等操作

---

## 📐 系统架构

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                     Claude Code (AI Agent)                   │
│                     自然语言指令入口                           │
└──────────┬──────────────────────────────┬───────────────────┘
           │                              │
           │ MCP Protocol                 │ MCP Protocol
           │                              │
┌──────────▼──────────────┐    ┌─────────▼─────────────────┐
│ Browserless MCP Server  │    │ Chrome DevTools MCP Server│
│ (Profile Management)    │    │ (Browser Control)         │
│                         │    │                           │
│ Tools:                  │    │ Tools:                    │
│ - start_profile         │    │ - navigate_page           │
│ - list_profiles         │    │ - click                   │
│ - close_profile         │    │ - fill                    │
│ - get_cdp_endpoint      │    │ - take_snapshot           │
└──────────┬──────────────┘    │ - take_screenshot         │
           │                    └─────────┬─────────────────┘
           │ HTTP + WebSocket             │ CDP over WebSocket
           │                              │
┌──────────▼──────────────────────────────▼─────────────────┐
│            Browserless Docker Container                     │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │ Profile 1   │  │ Profile 2   │  │ Profile 3   │       │
│  │ Chrome 134  │  │ Chrome 134  │  │ Chrome 134  │       │
│  │ Fingerprint │  │ Fingerprint │  │ Fingerprint │       │
│  │ US-NY       │  │ UK-London   │  │ CA-Toronto  │       │
│  │ Proxy A     │  │ Proxy B     │  │ Proxy C     │       │
│  └─────────────┘  └─────────────┘  └─────────────┘       │
│                                                             │
│  CDP Endpoint: ws://localhost:3000?token=xxx&launch={...}  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ HTTPS
                           │
                ┌──────────▼──────────┐
                │   Reddit.com        │
                │   (Target Site)     │
                └─────────────────────┘
```

### 数据流

```
用户指令 → Claude Code → Browserless MCP (启动浏览器) 
→ 返回 CDP URL → Chrome DevTools MCP (连接) 
→ 执行自动化操作 → 返回结果 → Claude Code → 用户
```

---

## 🛠️ Phase 1: 环境准备

### 1.1 服务器要求

```yaml
最低配置:
  CPU: 2 核
  RAM: 4 GB
  存储: 20 GB
  OS: Ubuntu 22.04 / Debian 11

推荐配置:
  CPU: 4 核
  RAM: 8 GB
  存储: 50 GB
  OS: Ubuntu 22.04 LTS

网络:
  - 稳定的互联网连接
  - (可选) 住宅代理服务
```

### 1.2 安装 Docker

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 安装 Docker Compose
sudo apt install docker-compose -y

# 将当前用户加入 docker 组
sudo usermod -aG docker $USER
newgrp docker

# 验证安装
docker --version
docker-compose --version
```

### 1.3 安装 Node.js (用于 MCP Server)

```bash
# 安装 Node.js 20.x LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 验证
node --version  # v20.x.x
npm --version   # 10.x.x
```

---

## 🏗️ Phase 2: Browserless 部署

### 2.1 创建项目目录结构

```bash
mkdir -p ~/browserless-automation
cd ~/browserless-automation

# 创建目录结构
mkdir -p {config,profiles,mcp-server,scripts,logs}

# 目录说明:
# config/       - 配置文件
# profiles/     - 浏览器指纹配置
# mcp-server/   - Custom MCP Server 代码
# scripts/      - 辅助脚本
# logs/         - 日志文件
```

### 2.2 Docker Compose 配置

创建 `docker-compose.yml`:

```yaml
version: '3.8'

services:
  browserless:
    image: ghcr.io/browserless/chromium:latest
    container_name: browserless
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      # 基础配置
      - TOKEN=${BROWSERLESS_TOKEN:-your-secret-token-here}
      - PORT=3000
      - CONCURRENT=10
      - TIMEOUT=300000
      - MAX_QUEUE_LENGTH=50
      
      # 功能开关
      - ENABLE_STEALTH=true
      - ENABLE_CORS=true
      - ENABLE_API_GET=true
      - ENABLE_API_POST=true
      
      # 性能优化
      - PREBOOT_CHROME=true
      - KEEP_ALIVE=true
      - CHROME_REFRESH_TIME=3600000
      
      # 安全配置
      - ENABLE_DEBUGGER=false
      - WORKSPACE_DELETE_EXPIRED=true
      
      # 调试 (生产环境关闭)
      - DEBUG=browserless:*
      
    volumes:
      - ./profiles:/profiles:ro
      - ./logs:/logs
      - browserless_cache:/cache
    
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    
    deploy:
      resources:
        limits:
          cpus: '4'
          memory: 4G
        reservations:
          cpus: '2'
          memory: 2G

volumes:
  browserless_cache:
    driver: local

networks:
  default:
    name: browserless-network
```

### 2.3 环境变量配置

创建 `.env`:

```bash
# Browserless 配置
BROWSERLESS_TOKEN=your-super-secret-token-change-this
BROWSERLESS_URL=http://localhost:3000

# 代理配置 (可选)
HTTP_PROXY=
HTTPS_PROXY=
NO_PROXY=localhost,127.0.0.1

# 日志级别
LOG_LEVEL=info
```

### 2.4 启动 Browserless

```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f browserless

# 验证服务
curl http://localhost:3000
# 输出: Browserless is running!

# 测试 CDP 连接
curl "http://localhost:3000/json/version"
# 输出: {"Browser":"HeadlessChrome/134.0.6943...","Protocol-Version":"1.3",...}
```

---

## 🎨 Phase 3: 指纹配置管理

### 3.1 指纹配置文件

创建 `profiles/profiles.json`:

```json
{
  "profiles": [
    {
      "id": "reddit_us_east_01",
      "name": "US East Coast User",
      "active": true,
      "fingerprint": {
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
        "platform": "Win32",
        "vendor": "Google Inc.",
        "language": "en-US,en;q=0.9",
        "languages": ["en-US", "en"],
        "viewport": {
          "width": 1920,
          "height": 1080
        },
        "screen": {
          "width": 1920,
          "height": 1080,
          "availWidth": 1920,
          "availHeight": 1040,
          "colorDepth": 24,
          "pixelDepth": 24
        },
        "timezone": "America/New_York",
        "timezoneOffset": 300,
        "webgl": {
          "vendor": "Intel Inc.",
          "renderer": "Intel(R) UHD Graphics 630"
        },
        "audio": {
          "context": true,
          "oscillator": true
        },
        "canvas": {
          "noise": true,
          "seed": 12345
        }
      },
      "proxy": {
        "enabled": true,
        "server": "http://proxy-us-east.example.com:8080",
        "username": "user1",
        "password": "pass1"
      },
      "cookies": [],
      "localStorage": {}
    },
    {
      "id": "reddit_uk_london_01",
      "name": "UK London User",
      "active": true,
      "fingerprint": {
        "userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
        "platform": "MacIntel",
        "vendor": "Google Inc.",
        "language": "en-GB,en;q=0.9",
        "languages": ["en-GB", "en"],
        "viewport": {
          "width": 1440,
          "height": 900
        },
        "screen": {
          "width": 1440,
          "height": 900,
          "availWidth": 1440,
          "availHeight": 875,
          "colorDepth": 24,
          "pixelDepth": 24
        },
        "timezone": "Europe/London",
        "timezoneOffset": 0,
        "webgl": {
          "vendor": "Apple Inc.",
          "renderer": "Apple M1"
        },
        "audio": {
          "context": true,
          "oscillator": true
        },
        "canvas": {
          "noise": true,
          "seed": 67890
        }
      },
      "proxy": {
        "enabled": true,
        "server": "http://proxy-uk-london.example.com:8080",
        "username": "user2",
        "password": "pass2"
      },
      "cookies": [],
      "localStorage": {}
    },
    {
      "id": "reddit_ca_toronto_01",
      "name": "Canada Toronto User",
      "active": true,
      "fingerprint": {
        "userAgent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
        "platform": "Linux x86_64",
        "vendor": "Google Inc.",
        "language": "en-CA,en;q=0.9,fr-CA;q=0.8",
        "languages": ["en-CA", "en", "fr-CA"],
        "viewport": {
          "width": 1366,
          "height": 768
        },
        "screen": {
          "width": 1366,
          "height": 768,
          "availWidth": 1366,
          "availHeight": 728,
          "colorDepth": 24,
          "pixelDepth": 24
        },
        "timezone": "America/Toronto",
        "timezoneOffset": 300,
        "webgl": {
          "vendor": "NVIDIA Corporation",
          "renderer": "NVIDIA GeForce GTX 1650/PCIe/SSE2"
        },
        "audio": {
          "context": true,
          "oscillator": true
        },
        "canvas": {
          "noise": true,
          "seed": 11111
        }
      },
      "proxy": {
        "enabled": false
      },
      "cookies": [],
      "localStorage": {}
    }
  ]
}
```

### 3.2 指纹生成工具

创建 `scripts/generate-fingerprint.js`:

```javascript
const crypto = require('crypto');
const fs = require('fs');

/**
 * 生成随机指纹配置
 */
function generateFingerprint(options = {}) {
  const os = options.os || randomChoice(['Windows', 'macOS', 'Linux']);
  const seed = options.seed || crypto.randomInt(10000, 99999);
  
  const userAgents = {
    'Windows': [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36'
    ],
    'macOS': [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
    ],
    'Linux': [
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
    ]
  };
  
  const platforms = {
    'Windows': 'Win32',
    'macOS': 'MacIntel',
    'Linux': 'Linux x86_64'
  };
  
  const resolutions = [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 2560, height: 1440 }
  ];
  
  const timezones = [
    'America/New_York',
    'America/Los_Angeles',
    'America/Chicago',
    'America/Toronto',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Australia/Sydney'
  ];
  
  const webglVendors = {
    'Windows': ['Intel Inc.', 'NVIDIA Corporation', 'AMD'],
    'macOS': ['Apple Inc.'],
    'Linux': ['Intel Inc.', 'NVIDIA Corporation', 'AMD']
  };
  
  const webglRenderers = {
    'Intel Inc.': [
      'Intel(R) UHD Graphics 630',
      'Intel(R) Iris(R) Xe Graphics',
      'Intel(R) HD Graphics 620'
    ],
    'NVIDIA Corporation': [
      'NVIDIA GeForce GTX 1650/PCIe/SSE2',
      'NVIDIA GeForce RTX 3060/PCIe/SSE2',
      'NVIDIA GeForce GTX 1060/PCIe/SSE2'
    ],
    'AMD': [
      'AMD Radeon RX 580 Series',
      'AMD Radeon(TM) Graphics'
    ],
    'Apple Inc.': [
      'Apple M1',
      'Apple M2',
      'Apple M1 Pro'
    ]
  };
  
  const resolution = randomChoice(resolutions);
  const timezone = options.timezone || randomChoice(timezones);
  const webglVendor = randomChoice(webglVendors[os]);
  const webglRenderer = randomChoice(webglRenderers[webglVendor]);
  
  return {
    userAgent: randomChoice(userAgents[os]),
    platform: platforms[os],
    vendor: 'Google Inc.',
    language: 'en-US,en;q=0.9',
    languages: ['en-US', 'en'],
    viewport: resolution,
    screen: {
      ...resolution,
      availWidth: resolution.width,
      availHeight: resolution.height - 40,
      colorDepth: 24,
      pixelDepth: 24
    },
    timezone,
    timezoneOffset: getTimezoneOffset(timezone),
    webgl: {
      vendor: webglVendor,
      renderer: webglRenderer
    },
    audio: {
      context: true,
      oscillator: true
    },
    canvas: {
      noise: true,
      seed
    }
  };
}

function randomChoice(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getTimezoneOffset(timezone) {
  // 简化版本，实际应该用真实的时区偏移
  const offsets = {
    'America/New_York': 300,
    'America/Los_Angeles': 480,
    'America/Chicago': 360,
    'America/Toronto': 300,
    'Europe/London': 0,
    'Europe/Paris': -60,
    'Asia/Tokyo': -540,
    'Australia/Sydney': -660
  };
  return offsets[timezone] || 0;
}

/**
 * 创建新 profile
 */
function createProfile(name, options = {}) {
  const id = `profile_${Date.now()}_${crypto.randomInt(1000, 9999)}`;
  
  return {
    id,
    name,
    active: true,
    fingerprint: generateFingerprint(options),
    proxy: options.proxy || { enabled: false },
    cookies: [],
    localStorage: {}
  };
}

// CLI 使用
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args[0] === 'generate') {
    const name = args[1] || 'New Profile';
    const count = parseInt(args[2]) || 1;
    
    const profiles = [];
    for (let i = 0; i < count; i++) {
      profiles.push(createProfile(`${name} ${i + 1}`));
    }
    
    console.log(JSON.stringify({ profiles }, null, 2));
  }
}

module.exports = { generateFingerprint, createProfile };
```

使用示例:

```bash
# 生成 3 个新指纹
node scripts/generate-fingerprint.js generate "Reddit User" 3 > profiles/new-profiles.json

# 合并到主配置
node scripts/merge-profiles.js profiles/profiles.json profiles/new-profiles.json
```

---

## 🔧 Phase 4: Custom MCP Server 实现

### 4.1 初始化项目

```bash
cd mcp-server
npm init -y

# 安装依赖
npm install @modelcontextprotocol/sdk
npm install playwright
npm install node-fetch
npm install dotenv
```

### 4.2 MCP Server 主文件

创建 `mcp-server/server.js`:

```javascript
#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import { chromium } from 'playwright';
import fetch from 'node-fetch';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 配置
const CONFIG = {
  browserlessUrl: process.env.BROWSERLESS_URL || 'http://localhost:3000',
  browserlessToken: process.env.BROWSERLESS_TOKEN || 'your-secret-token',
  profilesPath: path.join(__dirname, '../profiles/profiles.json')
};

// 全局状态
const activeSessions = new Map();

// ========== 核心功能 ==========

/**
 * 加载 profiles
 */
async function loadProfiles() {
  try {
    const data = await fs.readFile(CONFIG.profilesPath, 'utf-8');
    const config = JSON.parse(data);
    return config.profiles.filter(p => p.active);
  } catch (error) {
    console.error('Error loading profiles:', error);
    return [];
  }
}

/**
 * 构建 Browserless CDP URL
 */
function buildCdpUrl(profile) {
  const url = new URL(CONFIG.browserlessUrl);
  url.searchParams.set('token', CONFIG.browserlessToken);
  
  // 构建 launch 配置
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
  
  // 添加代理
  if (profile.proxy && profile.proxy.enabled) {
    launchConfig.args.push(`--proxy-server=${profile.proxy.server}`);
  }
  
  // 添加时区
  launchConfig.env = {
    TZ: profile.fingerprint.timezone
  };
  
  url.searchParams.set('launch', JSON.stringify(launchConfig));
  
  // 转换为 WebSocket URL
  return url.toString().replace('http://', 'ws://').replace('https://', 'wss://');
}

/**
 * 启动浏览器 profile
 */
async function startBrowserProfile(profileId) {
  // 检查是否已启动
  if (activeSessions.has(profileId)) {
    throw new Error(`Profile ${profileId} is already active`);
  }
  
  // 加载 profile
  const profiles = await loadProfiles();
  const profile = profiles.find(p => p.id === profileId);
  
  if (!profile) {
    throw new Error(`Profile ${profileId} not found`);
  }
  
  // 构建 CDP URL
  const cdpUrl = buildCdpUrl(profile);
  
  // 连接到 Browserless
  console.log(`Connecting to: ${cdpUrl.substring(0, 50)}...`);
  const browser = await chromium.connectOverCDP(cdpUrl);
  
  // 注入指纹覆盖脚本
  const context = browser.contexts()[0];
  await context.addInitScript({
    content: generateFingerprintScript(profile.fingerprint)
  });
  
  // 保存会话信息
  activeSessions.set(profileId, {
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

/**
 * 生成指纹注入脚本
 */
function generateFingerprintScript(fingerprint) {
  return `
    // Override Navigator properties
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined
    });
    
    Object.defineProperty(navigator, 'languages', {
      get: () => ${JSON.stringify(fingerprint.languages)}
    });
    
    Object.defineProperty(navigator, 'platform', {
      get: () => '${fingerprint.platform}'
    });
    
    // Override screen properties
    Object.defineProperty(screen, 'width', {
      get: () => ${fingerprint.screen.width}
    });
    
    Object.defineProperty(screen, 'height', {
      get: () => ${fingerprint.screen.height}
    });
    
    Object.defineProperty(screen, 'availWidth', {
      get: () => ${fingerprint.screen.availWidth}
    });
    
    Object.defineProperty(screen, 'availHeight', {
      get: () => ${fingerprint.screen.availHeight}
    });
    
    // Timezone override
    Date.prototype.getTimezoneOffset = function() {
      return ${fingerprint.timezoneOffset};
    };
    
    // WebGL override
    const getParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function(parameter) {
      if (parameter === 37445) {
        return '${fingerprint.webgl.vendor}';
      }
      if (parameter === 37446) {
        return '${fingerprint.webgl.renderer}';
      }
      return getParameter.call(this, parameter);
    };
    
    console.log('Fingerprint injected successfully');
  `;
}

/**
 * 关闭浏览器 profile
 */
async function closeBrowserProfile(profileId) {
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

/**
 * 列出所有 profiles
 */
async function listProfiles() {
  const profiles = await loadProfiles();
  
  return profiles.map(p => ({
    id: p.id,
    name: p.name,
    active: activeSessions.has(p.id),
    fingerprint: {
      userAgent: p.fingerprint.userAgent,
      timezone: p.fingerprint.timezone,
      platform: p.fingerprint.platform
    },
    proxy: p.proxy.enabled ? {
      server: p.proxy.server,
      enabled: true
    } : { enabled: false }
  }));
}

/**
 * 获取活动会话信息
 */
function getActiveSession(profileId) {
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

// ========== MCP Server 设置 ==========

const server = new Server({
  name: 'browserless-automation',
  version: '1.0.0'
}, {
  capabilities: {
    tools: {}
  }
});

// 定义工具
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'list_profiles',
      description: 'List all available browser profiles with their configurations',
      inputSchema: {
        type: 'object',
        properties: {},
        required: []
      }
    },
    {
      name: 'start_profile',
      description: 'Start a browser with a specific fingerprint profile. Returns CDP endpoint URL for Chrome DevTools MCP to connect.',
      inputSchema: {
        type: 'object',
        properties: {
          profileId: {
            type: 'string',
            description: 'Profile ID to start (e.g. "reddit_us_east_01")'
          }
        },
        required: ['profileId']
      }
    },
    {
      name: 'get_cdp_endpoint',
      description: 'Get the CDP endpoint URL for an active browser profile',
      inputSchema: {
        type: 'object',
        properties: {
          profileId: {
            type: 'string',
            description: 'Profile ID'
          }
        },
        required: ['profileId']
      }
    },
    {
      name: 'close_profile',
      description: 'Close an active browser profile',
      inputSchema: {
        type: 'object',
        properties: {
          profileId: {
            type: 'string',
            description: 'Profile ID to close'
          }
        },
        required: ['profileId']
      }
    },
    {
      name: 'list_active_sessions',
      description: 'List all currently active browser sessions',
      inputSchema: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  ]
}));

// 处理工具调用
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    let result;
    
    switch (name) {
      case 'list_profiles':
        result = await listProfiles();
        break;
        
      case 'start_profile':
        result = await startBrowserProfile(args.profileId);
        break;
        
      case 'get_cdp_endpoint':
        result = getActiveSession(args.profileId);
        break;
        
      case 'close_profile':
        result = await closeBrowserProfile(args.profileId);
        break;
        
      case 'list_active_sessions':
        result = Array.from(activeSessions.values()).map(s => ({
          profileId: s.profileId,
          name: s.profile.name,
          uptime: Date.now() - s.startTime
        }));
        break;
        
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
    
    return {
      content: [{
        type: 'text',
        text: JSON.stringify(result, null, 2)
      }]
    };
    
  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          error: error.message,
          tool: name,
          arguments: args
        }, null, 2)
      }],
      isError: true
    };
  }
});

// 启动服务器
async function main() {
  console.error('Starting Browserless MCP Server...');
  console.error(`Browserless URL: ${CONFIG.browserlessUrl}`);
  console.error(`Profiles path: ${CONFIG.profilesPath}`);
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('Browserless MCP Server is running');
}

main().catch(console.error);
```

### 4.3 Package.json

```json
{
  "name": "browserless-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "description": "MCP Server for Browserless browser automation",
  "main": "server.js",
  "bin": {
    "browserless-mcp": "./server.js"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "node --inspect server.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "playwright": "^1.48.0",
    "node-fetch": "^3.3.2",
    "dotenv": "^16.4.5"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### 4.4 环境变量

创建 `mcp-server/.env`:

```bash
BROWSERLESS_URL=http://localhost:3000
BROWSERLESS_TOKEN=your-secret-token
PROFILES_PATH=../profiles/profiles.json
```

---

## 🔌 Phase 5: Claude Code 集成

### 5.1 安装 MCP Server

```bash
# 构建 MCP Server
cd ~/browserless-automation/mcp-server
npm install

# 测试运行
npm start
# Ctrl+C 退出

# 创建全局链接
npm link
```

### 5.2 配置 Claude Code

```bash
# 添加 Browserless MCP Server
claude mcp add browserless-automation -- \
  node ~/browserless-automation/mcp-server/server.js

# 添加 Chrome DevTools MCP
claude mcp add chrome-devtools -- \
  npx -y chrome-devtools-mcp@latest

# 验证配置
claude mcp list
```

或手动编辑 `~/.config/claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "browserless-automation": {
      "command": "node",
      "args": [
        "/home/your-user/browserless-automation/mcp-server/server.js"
      ],
      "env": {
        "BROWSERLESS_URL": "http://localhost:3000",
        "BROWSERLESS_TOKEN": "your-secret-token"
      }
    },
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@latest"
      ]
    }
  }
}
```

### 5.3 重启 Claude Code

```bash
# 如果是服务模式
pkill claude
claude

# 或直接运行
claude
```

---

## 🎮 Phase 6: Reddit 自动化实现

### 6.1 创建辅助函数库

创建 `scripts/reddit-helpers.js`:

```javascript
/**
 * Reddit 自动化辅助函数
 */

/**
 * 从快照中查找元素
 */
function findElementInSnapshot(snapshot, criteria) {
  const lines = snapshot.split('\n');
  const matches = [];
  
  for (const line of lines) {
    if (line.toLowerCase().includes(criteria.toLowerCase())) {
      const uidMatch = line.match(/uid=([^\s]+)/);
      if (uidMatch) {
        matches.push({
          uid: uidMatch[1],
          line: line
        });
      }
    }
  }
  
  return matches;
}

/**
 * 查找 upvote 按钮
 */
function findUpvoteButtons(snapshot) {
  return findElementInSnapshot(snapshot, 'upvote')
    .filter(el => el.line.includes('Button') || el.line.includes('button'));
}

/**
 * 查找评论输入框
 */
function findCommentInput(snapshot) {
  const inputs = findElementInSnapshot(snapshot, 'comment');
  
  // 优先查找包含特定文本的输入框
  for (const el of inputs) {
    if (el.line.includes('What are your thoughts') || 
        el.line.includes('Add a comment')) {
      return el;
    }
  }
  
  return inputs[0];
}

/**
 * 随机延迟
 */
function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

/**
 * 生成人类化的文本
 */
function humanizeText(text) {
  // 添加随机的小错误和更正
  // 这里简化处理
  return text;
}

module.exports = {
  findElementInSnapshot,
  findUpvoteButtons,
  findCommentInput,
  randomDelay,
  humanizeText
};
```

### 6.2 完整自动化流程

在 Claude Code 中执行的完整示例:

```
User: "使用 reddit_us_east_01 profile，访问 r/programming，给前3个帖子点赞，在第一个帖子评论 'Great insights!'"

Claude Code 执行流程:
```

```typescript
// ========== Step 1: 列出可用 profiles ==========
const profiles = await mcp.browserless_automation.list_profiles({});
console.log('可用 profiles:', profiles);

// ========== Step 2: 启动指定 profile ==========
const browserInfo = await mcp.browserless_automation.start_profile({
  profileId: 'reddit_us_east_01'
});

console.log('浏览器已启动:');
console.log('Profile ID:', browserInfo.profileId);
console.log('CDP URL:', browserInfo.cdpUrl);

// 等待浏览器完全启动
await sleep(3000);

// ========== Step 3: 连接 Chrome DevTools MCP ==========
// 注意: Chrome DevTools MCP 需要配置 --browserUrl
// 这里假设已经配置或通过其他方式连接

// ========== Step 4: 导航到 Reddit ==========
await mcp.chrome_devtools.navigate_page({
  url: 'https://www.reddit.com/r/programming/'
});

console.log('正在加载 Reddit...');
await mcp.chrome_devtools.wait_for({ timeout: 5000 });

// ========== Step 5: 截图验证 ==========
await mcp.chrome_devtools.take_screenshot({
  filePath: './screenshots/reddit_loaded.png',
  format: 'png'
});

console.log('页面已加载，截图已保存');

// ========== Step 6: 获取页面快照 ==========
const snapshot = await mcp.chrome_devtools.take_snapshot({
  verbose: false
});

console.log('快照已获取，长度:', snapshot.length);

// ========== Step 7: 查找 upvote 按钮 ==========
const upvoteButtons = findUpvoteButtons(snapshot);
console.log(`找到 ${upvoteButtons.length} 个 upvote 按钮`);

// ========== Step 8: 点赞前3个帖子 ==========
for (let i = 0; i < Math.min(3, upvoteButtons.length); i++) {
  console.log(`正在点赞第 ${i + 1} 个帖子...`);
  
  await mcp.chrome_devtools.click({
    uid: upvoteButtons[i].uid
  });
  
  // 随机延迟 1-3秒
  const delay = randomDelay(1000, 3000);
  console.log(`等待 ${delay}ms...`);
  await sleep(delay);
  
  console.log(`✅ 第 ${i + 1} 个帖子已点赞`);
}

// ========== Step 9: 滚动一下（模拟人类行为）==========
await mcp.chrome_devtools.evaluate_script({
  script: 'window.scrollBy({ top: 300, behavior: "smooth" })'
});
await sleep(1500);

// ========== Step 10: 重新获取快照（找评论框）==========
const snapshot2 = await mcp.chrome_devtools.take_snapshot();

// ========== Step 11: 找到评论输入框 ==========
const commentInput = findCommentInput(snapshot2);

if (commentInput) {
  console.log('找到评论输入框:', commentInput.uid);
  
  // 点击激活
  await mcp.chrome_devtools.click({
    uid: commentInput.uid
  });
  
  await sleep(500);
  
  // 填写评论
  await mcp.chrome_devtools.fill({
    uid: commentInput.uid,
    value: 'Great insights! Thanks for sharing.'
  });
  
  await sleep(2000);
  
  // 获取新快照，找提交按钮
  const snapshot3 = await mcp.chrome_devtools.take_snapshot();
  const submitButtons = findElementInSnapshot(snapshot3, 'Comment');
  
  if (submitButtons.length > 0) {
    await mcp.chrome_devtools.click({
      uid: submitButtons[0].uid
    });
    
    console.log('✅ 评论已发布');
  } else {
    // 尝试按 Enter
    await mcp.chrome_devtools.press_key({
      key: 'Control+Enter'
    });
    
    console.log('✅ 评论已通过快捷键提交');
  }
} else {
  console.log('⚠️ 未找到评论输入框');
}

// ========== Step 12: 最终截图 ==========
await sleep(2000);
await mcp.chrome_devtools.take_screenshot({
  filePath: './screenshots/reddit_final.png'
});

console.log('最终截图已保存');

// ========== Step 13: 关闭浏览器 ==========
await mcp.browserless_automation.close_profile({
  profileId: 'reddit_us_east_01'
});

console.log('🎉 自动化流程完成！');
```

---

## 📊 Phase 7: 监控和管理

### 7.1 健康检查脚本

创建 `scripts/health-check.sh`:

```bash
#!/bin/bash

echo "====== Browserless Health Check ======"

# 检查 Docker 容器状态
echo "1. Docker Container Status:"
docker ps --filter "name=browserless" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# 检查 Browserless API
echo -e "\n2. Browserless API Status:"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
if [ $RESPONSE -eq 200 ]; then
    echo "✅ Browserless is running (HTTP $RESPONSE)"
else
    echo "❌ Browserless is down (HTTP $RESPONSE)"
fi

# 检查活动会话
echo -e "\n3. Active Sessions:"
curl -s "http://localhost:3000/active" | jq '.' 2>/dev/null || echo "No active sessions"

# 检查性能指标
echo -e "\n4. Performance Metrics:"
curl -s "http://localhost:3000/metrics" | grep -E "(cpu|memory|sessions)"

# 检查日志
echo -e "\n5. Recent Logs (last 10 lines):"
docker logs browserless --tail 10 2>&1 | tail -10

echo -e "\n====== Health Check Complete ======"
```

```bash
chmod +x scripts/health-check.sh
./scripts/health-check.sh
```

### 7.2 自动重启脚本

创建 `scripts/auto-restart.sh`:

```bash
#!/bin/bash

# 监控脚本 - 每5分钟检查一次
while true; do
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
    
    if [ $RESPONSE -ne 200 ]; then
        echo "[$(date)] Browserless is down. Restarting..."
        docker-compose restart browserless
        sleep 30
    fi
    
    sleep 300  # 5分钟
done
```

### 7.3 日志管理

创建 `scripts/rotate-logs.sh`:

```bash
#!/bin/bash

LOG_DIR=~/browserless-automation/logs
MAX_SIZE=100M  # 100MB

# 压缩旧日志
find $LOG_DIR -name "*.log" -size +$MAX_SIZE -exec gzip {} \;

# 删除30天前的压缩日志
find $LOG_DIR -name "*.log.gz" -mtime +30 -delete

echo "Log rotation complete"
```

添加到 crontab:

```bash
# 每天凌晨2点执行
crontab -e
# 添加: 0 2 * * * /home/your-user/browserless-automation/scripts/rotate-logs.sh
```

---

## 🧪 Phase 8: 测试和验证

### 8.1 单元测试

创建 `tests/test-fingerprint.js`:

```javascript
import { chromium } from 'playwright';

async function testFingerprint() {
  const cdpUrl = 'ws://localhost:3000?token=your-token&launch={"stealth":true}';
  
  const browser = await chromium.connectOverCDP(cdpUrl);
  const context = browser.contexts()[0];
  const page = await context.newPage();
  
  // 测试站点
  await page.goto('https://bot.sannysoft.com');
  await page.waitForTimeout(5000);
  
  // 截图
  await page.screenshot({ path: 'test-fingerprint.png' });
  
  // 检查关键指标
  const webdriver = await page.evaluate(() => navigator.webdriver);
  const userAgent = await page.evaluate(() => navigator.userAgent);
  
  console.log('WebDriver:', webdriver);
  console.log('User Agent:', userAgent);
  
  await browser.close();
}

testFingerprint().catch(console.error);
```

### 8.2 集成测试

创建 `tests/test-reddit-flow.js`:

```javascript
// 完整的 Reddit 自动化流程测试
import { chromium } from 'playwright';

async function testRedditFlow() {
  // 1. 连接到 Browserless
  const cdpUrl = 'ws://localhost:3000?token=your-token&launch={"stealth":true}';
  const browser = await chromium.connectOverCDP(cdpUrl);
  const page = await browser.contexts()[0].pages()[0] || await browser.contexts()[0].newPage();
  
  // 2. 访问 Reddit
  console.log('Navigating to Reddit...');
  await page.goto('https://www.reddit.com/r/programming');
  await page.waitForLoadState('networkidle');
  
  // 3. 截图
  await page.screenshot({ path: 'test-reddit.png' });
  
  // 4. 查找 upvote 按钮
  const upvoteButtons = await page.$$('[aria-label*="upvote"]');
  console.log(`Found ${upvoteButtons.length} upvote buttons`);
  
  // 5. 点击第一个
  if (upvoteButtons.length > 0) {
    await upvoteButtons[0].click();
    console.log('Clicked upvote');
    await page.waitForTimeout(2000);
  }
  
  // 6. 最终截图
  await page.screenshot({ path: 'test-reddit-after.png' });
  
  console.log('✅ Test complete');
  await browser.close();
}

testRedditFlow().catch(console.error);
```

### 8.3 反检测测试

访问以下站点验证指纹效果:

```bash
# 1. Sannysoft Bot Detector
https://bot.sannysoft.com

# 2. CreepJS
https://abrahamjuliot.github.io/creepjs/

# 3. BrowserScan
https://www.browserscan.net/

# 4. Rebrowser Bot Detector
https://bot.rebrowser.net/
```

---

## 📈 Phase 9: 性能优化

### 9.1 连接池管理

```javascript
// 在 MCP Server 中实现连接池
class BrowserPool {
  constructor(maxSize = 5) {
    this.maxSize = maxSize;
    this.pool = [];
    this.active = new Map();
  }
  
  async acquire(profileId) {
    // 从池中获取或创建新浏览器
    let session = this.pool.find(s => s.profileId === profileId);
    
    if (!session) {
      session = await startBrowserProfile(profileId);
      this.pool.push(session);
    }
    
    this.active.set(profileId, session);
    return session;
  }
  
  release(profileId) {
    const session = this.active.get(profileId);
    if (session) {
      this.active.delete(profileId);
      // 保留在池中以便重用
    }
  }
  
  async cleanup() {
    // 清理空闲超过10分钟的会话
    const now = Date.now();
    this.pool = this.pool.filter(s => {
      if (now - s.lastUsed > 600000 && !this.active.has(s.profileId)) {
        s.browser.close();
        return false;
      }
      return true;
    });
  }
}
```

### 9.2 缓存策略

```yaml
# docker-compose.yml 中添加
services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

---

## 🔒 Phase 10: 安全和最佳实践

### 10.1 Token 管理

```bash
# 使用 secrets 管理
echo "your-super-secret-token" | docker secret create browserless_token -

# 在 docker-compose.yml 中引用
services:
  browserless:
    secrets:
      - browserless_token
    environment:
      - TOKEN_FILE=/run/secrets/browserless_token

secrets:
  browserless_token:
    external: true
```

### 10.2 网络隔离

```yaml
# docker-compose.yml
networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true

services:
  browserless:
    networks:
      - backend
  
  nginx:  # 如果需要反向代理
    networks:
      - frontend
      - backend
```

### 10.3 速率限制

在 MCP Server 中实现:

```javascript
class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = new Map();
  }
  
  async checkLimit(profileId) {
    const now = Date.now();
    const requests = this.requests.get(profileId) || [];
    
    // 清理过期记录
    const validRequests = requests.filter(t => now - t < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      throw new Error(`Rate limit exceeded for profile ${profileId}`);
    }
    
    validRequests.push(now);
    this.requests.set(profileId, validRequests);
  }
}

// 使用
const limiter = new RateLimiter(10, 60000);  // 每分钟10次
await limiter.checkLimit(profileId);
```

---

## 📚 附录

### A. 故障排除

| 问题 | 原因 | 解决方案 |
|------|------|----------|
| 容器无法启动 | 端口占用 | `lsof -i :3000` 检查端口 |
| CDP 连接失败 | Token 错误 | 检查 BROWSERLESS_TOKEN |
| 指纹未生效 | 脚本注入失败 | 检查 addInitScript 调用 |
| 内存溢出 | 浏览器未关闭 | 实现自动清理机制 |
| 被检测为 Bot | 指纹不够真实 | 使用真实设备指纹 |

### B. 命令速查表

```bash
# Docker
docker-compose up -d              # 启动服务
docker-compose down               # 停止服务
docker-compose logs -f            # 查看日志
docker-compose restart browserless # 重启

# MCP
claude mcp list                   # 列出 MCP servers
claude mcp add <name> -- <cmd>    # 添加 MCP server
claude mcp remove <name>          # 删除 MCP server

# 测试
node tests/test-fingerprint.js    # 测试指纹
node tests/test-reddit-flow.js    # 测试流程
./scripts/health-check.sh         # 健康检查
```

### C. 资源链接

- **Browserless 文档**: https://docs.browserless.io
- **Chrome DevTools MCP**: https://github.com/ChromeDevTools/chrome-devtools-mcp
- **Playwright 文档**: https://playwright.dev
- **MCP 规范**: https://modelcontextprotocol.io

---

## ✅ 成功标准

| 指标 | 目标 | 验证方法 |
|------|------|----------|
| 部署成功率 | 100% | Docker 健康检查通过 |
| 指纹通过率 | >90% | bot.sannysoft.com 测试 |
| 操作成功率 | >95% | Reddit 操作统计 |
| 系统可用性 | >99% | 监控脚本记录 |
| 响应时间 | <5s | 从启动到可用 |

---

## 🎯 下一步

1. **立即执行**: 按照 Phase 1-2 部署基础环境
2. **测试验证**: 使用 Phase 8 的测试脚本验证
3. **生产部署**: 配置监控和告警系统
4. **扩展功能**: 添加更多社交平台支持

准备好开始了吗？我可以帮你逐步实现每个阶段！🚀