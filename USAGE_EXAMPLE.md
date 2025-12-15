# 📖 Browserless MCP Server 使用指南

## 🚀 快速开始

### 1. 配置 Claude Code

编辑 Claude Code 配置文件 (`~/.config/claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "browserless-automation": {
      "command": "node",
      "args": [
        "/mnt/c/Users/ran/Desktop/browser-automation-with-skills/mcp-server/server.js"
      ],
      "env": {
        "BROWSERLESS_URL": "http://localhost:3000",
        "BROWSERLESS_TOKEN": "28b4ce454fb7feaa39d73ea1530c81dec2bab5148764c4ca34779af64d60a184"
      }
    }
  }
}
```

### 2. 重启 Claude Code

```bash
# 如果 Claude Code 正在运行，重启它
pkill claude
claude
```

---

## 🎯 使用示例

### 示例 1: 列出所有可用的 Profiles

**用户指令**:
```
列出所有可用的浏览器 profiles
```

**Claude Code 执行**:
```javascript
const profiles = await mcp.browserless_automation.list_profiles({});
console.log(profiles);
```

**预期输出**:
```json
[
  {
    "id": "reddit_us_east_01",
    "name": "US East Coast User",
    "active": false,
    "fingerprint": {
      "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
      "timezone": "America/New_York",
      "platform": "Win32"
    },
    "proxy": {
      "enabled": false
    }
  }
]
```

---

### 示例 2: 启动浏览器并访问 Reddit

**用户指令**:
```
使用 reddit_us_east_01 profile 启动浏览器，访问 r/programming
```

**Claude Code 执行流程**:

```javascript
// Step 1: 启动 profile
const browserInfo = await mcp.browserless_automation.start_profile({
  profileId: 'reddit_us_east_01'
});

console.log('浏览器已启动');
console.log('CDP URL:', browserInfo.cdpUrl);

// Step 2: 使用 Chrome DevTools MCP 连接
// (假设已配置 chrome-devtools MCP server)
await mcp.chrome_devtools.navigate_page({
  url: 'https://www.reddit.com/r/programming/'
});

// Step 3: 等待页面加载
await mcp.chrome_devtools.wait_for({ timeout: 5000 });

// Step 4: 截图验证
await mcp.chrome_devtools.take_screenshot({
  filePath: './reddit-loaded.png'
});

console.log('✅ 页面已加载并截图');
```

---

### 示例 3: Reddit 自动点赞

**用户指令**:
```
在 r/programming 给前 3 个帖子点赞
```

**Claude Code 执行流程**:

```javascript
// Step 1: 获取页面快照
const snapshot = await mcp.chrome_devtools.take_snapshot();

// Step 2: 查找 upvote 按钮
function findUpvoteButtons(snapshot) {
  const lines = snapshot.split('\n');
  return lines
    .filter(line =>
      line.toLowerCase().includes('upvote') &&
      (line.includes('Button') || line.includes('button'))
    )
    .map(line => {
      const match = line.match(/uid=([^\s]+)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);
}

const upvoteUIDs = findUpvoteButtons(snapshot);
console.log(`找到 ${upvoteUIDs.length} 个 upvote 按钮`);

// Step 3: 点赞前 3 个帖子
for (let i = 0; i < Math.min(3, upvoteUIDs.length); i++) {
  console.log(`正在点赞第 ${i + 1} 个帖子...`);

  await mcp.chrome_devtools.click({
    uid: upvoteUIDs[i]
  });

  // 随机延迟 1-3 秒（模拟人类行为）
  const delay = 1000 + Math.random() * 2000;
  await new Promise(r => setTimeout(r, delay));

  console.log(`✅ 第 ${i + 1} 个帖子已点赞`);
}
```

---

### 示例 4: Reddit 自动评论

**用户指令**:
```
在第一个帖子评论 "Great insights! Thanks for sharing."
```

**Claude Code 执行流程**:

```javascript
// Step 1: 滚动到评论区
await mcp.chrome_devtools.evaluate_script({
  script: 'window.scrollBy({ top: 300, behavior: "smooth" })'
});

await new Promise(r => setTimeout(r, 1500));

// Step 2: 获取新快照
const snapshot = await mcp.chrome_devtools.take_snapshot();

// Step 3: 查找评论输入框
function findCommentInput(snapshot) {
  const lines = snapshot.split('\n');
  for (const line of lines) {
    if (
      line.toLowerCase().includes('comment') &&
      (line.includes('TextBox') || line.includes('textbox'))
    ) {
      const match = line.match(/uid=([^\s]+)/);
      if (match) return match[1];
    }
  }
  return null;
}

const commentUID = findCommentInput(snapshot);

if (commentUID) {
  // Step 4: 点击激活输入框
  await mcp.chrome_devtools.click({ uid: commentUID });
  await new Promise(r => setTimeout(r, 500));

  // Step 5: 填写评论
  await mcp.chrome_devtools.fill({
    uid: commentUID,
    value: 'Great insights! Thanks for sharing.'
  });

  await new Promise(r => setTimeout(r, 2000));

  // Step 6: 提交评论（尝试 Ctrl+Enter）
  await mcp.chrome_devtools.press_key({
    key: 'Enter',
    modifiers: ['Control']
  });

  console.log('✅ 评论已发布');
} else {
  console.log('⚠️ 未找到评论输入框');
}
```

---

### 示例 5: 关闭浏览器

**用户指令**:
```
关闭浏览器
```

**Claude Code 执行**:
```javascript
const result = await mcp.browserless_automation.close_profile({
  profileId: 'reddit_us_east_01'
});

console.log('浏览器已关闭');
console.log('运行时长:', result.duration, 'ms');
```

---

## 🔧 高级用法

### 管理多个活跃会话

```javascript
// 列出所有活跃会话
const sessions = await mcp.browserless_automation.list_active_sessions({});

console.log('活跃会话:', sessions);
// [
//   {
//     "profileId": "reddit_us_east_01",
//     "name": "US East Coast User",
//     "uptime": 45000
//   }
// ]
```

### 获取 CDP Endpoint

```javascript
// 获取特定 profile 的 CDP endpoint
const session = await mcp.browserless_automation.get_cdp_endpoint({
  profileId: 'reddit_us_east_01'
});

console.log('CDP URL:', session.cdpUrl);
console.log('运行时长:', session.uptime, 'ms');
```

---

## 🎨 完整自动化流程示例

### Reddit 完整操作流程

**用户指令**:
```
使用 reddit_us_east_01 profile，访问 r/programming，
给前 3 个帖子点赞，在第一个帖子评论，然后关闭浏览器
```

**Claude Code 完整执行**:

```javascript
// ========== Phase 1: 启动浏览器 ==========
console.log('🚀 启动浏览器...');
const browserInfo = await mcp.browserless_automation.start_profile({
  profileId: 'reddit_us_east_01'
});

console.log('✅ 浏览器已启动');
console.log('   Profile:', browserInfo.profileId);
console.log('   User Agent:', browserInfo.fingerprint.userAgent);
console.log('   Timezone:', browserInfo.fingerprint.timezone);

// ========== Phase 2: 导航到 Reddit ==========
console.log('\n📍 导航到 Reddit...');
await mcp.chrome_devtools.navigate_page({
  url: 'https://www.reddit.com/r/programming/'
});

await mcp.chrome_devtools.wait_for({ timeout: 5000 });
console.log('✅ 页面已加载');

// ========== Phase 3: 截图验证 ==========
await mcp.chrome_devtools.take_screenshot({
  filePath: './screenshots/reddit-loaded.png'
});
console.log('✅ 截图已保存');

// ========== Phase 4: 获取页面快照 ==========
console.log('\n📸 获取页面快照...');
const snapshot = await mcp.chrome_devtools.take_snapshot();

// ========== Phase 5: 点赞操作 ==========
console.log('\n👍 开始点赞...');
const upvoteButtons = findUpvoteButtons(snapshot);
console.log(`找到 ${upvoteButtons.length} 个 upvote 按钮`);

for (let i = 0; i < Math.min(3, upvoteButtons.length); i++) {
  console.log(`   点赞第 ${i + 1} 个帖子...`);

  await mcp.chrome_devtools.click({
    uid: upvoteButtons[i]
  });

  const delay = 1000 + Math.random() * 2000;
  await new Promise(r => setTimeout(r, delay));

  console.log(`   ✅ 第 ${i + 1} 个帖子已点赞`);
}

// ========== Phase 6: 滚动页面 ==========
console.log('\n📜 滚动页面...');
await mcp.chrome_devtools.evaluate_script({
  script: 'window.scrollBy({ top: 300, behavior: "smooth" })'
});

await new Promise(r => setTimeout(r, 1500));

// ========== Phase 7: 评论操作 ==========
console.log('\n💬 开始评论...');
const snapshot2 = await mcp.chrome_devtools.take_snapshot();
const commentUID = findCommentInput(snapshot2);

if (commentUID) {
  console.log('   找到评论输入框');

  await mcp.chrome_devtools.click({ uid: commentUID });
  await new Promise(r => setTimeout(r, 500));

  await mcp.chrome_devtools.fill({
    uid: commentUID,
    value: 'Great insights! Thanks for sharing.'
  });

  await new Promise(r => setTimeout(r, 2000));

  await mcp.chrome_devtools.press_key({
    key: 'Enter',
    modifiers: ['Control']
  });

  console.log('   ✅ 评论已发布');
} else {
  console.log('   ⚠️ 未找到评论输入框');
}

// ========== Phase 8: 最终截图 ==========
console.log('\n📸 保存最终截图...');
await new Promise(r => setTimeout(r, 2000));
await mcp.chrome_devtools.take_screenshot({
  filePath: './screenshots/reddit-final.png'
});

// ========== Phase 9: 关闭浏览器 ==========
console.log('\n🛑 关闭浏览器...');
const closeResult = await mcp.browserless_automation.close_profile({
  profileId: 'reddit_us_east_01'
});

console.log('✅ 浏览器已关闭');
console.log('   运行时长:', (closeResult.duration / 1000).toFixed(2), '秒');

console.log('\n🎉 自动化流程完成！');
```

---

## 📚 辅助函数

### 查找 Upvote 按钮

```javascript
function findUpvoteButtons(snapshot) {
  const lines = snapshot.split('\n');
  return lines
    .filter(line =>
      line.toLowerCase().includes('upvote') &&
      (line.includes('Button') || line.includes('button'))
    )
    .map(line => {
      const match = line.match(/uid=([^\s]+)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);
}
```

### 查找评论输入框

```javascript
function findCommentInput(snapshot) {
  const lines = snapshot.split('\n');
  for (const line of lines) {
    if (
      line.toLowerCase().includes('comment') &&
      (line.includes('TextBox') || line.includes('textbox'))
    ) {
      const match = line.match(/uid=([^\s]+)/);
      if (match) return match[1];
    }
  }
  return null;
}
```

### 随机延迟（模拟人类行为）

```javascript
function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

// 使用
await new Promise(r => setTimeout(r, randomDelay(1000, 3000)));
```

---

## ⚠️ 注意事项

1. **速率限制**: 避免过于频繁的操作，建议在操作之间添加 1-3 秒的随机延迟
2. **错误处理**: 始终使用 try-catch 包裹 MCP 调用
3. **资源清理**: 使用完毕后及时关闭浏览器 profile
4. **Token 安全**: 不要在代码中硬编码 token，使用环境变量
5. **并发限制**: Browserless 默认最多支持 10 个并发浏览器

---

## 🐛 故障排除

### 问题 1: 连接失败

**错误**: `WebSocket error: 401 Unauthorized`

**解决方案**: 检查 BROWSERLESS_TOKEN 是否正确

```bash
# 查看容器中的 token
docker exec browserless printenv | grep TOKEN
```

### 问题 2: Profile 未找到

**错误**: `Profile xxx not found`

**解决方案**: 检查 profiles.json 文件

```bash
# 查看可用的 profiles
cat profiles/profiles.json | jq '.profiles[].id'
```

### 问题 3: 浏览器启动超时

**错误**: `Timeout waiting for browser`

**解决方案**: 检查 Browserless 容器状态

```bash
# 查看容器日志
docker logs browserless --tail 50

# 重启容器
docker compose restart browserless
```

---

## 📖 相关文档

- [Chrome DevTools MCP 文档](./docs/lib_docs/chrome_dev_tool_mcp.md)
- [项目 PRD](./docs/prd/step1_connect.md)
- [测试结果](./TEST_RESULTS.md)
- [Browserless 官方文档](https://docs.browserless.io)
- [MCP 协议规范](https://modelcontextprotocol.io)
