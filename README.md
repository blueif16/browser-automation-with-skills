# Browserless + MCP 自动化系统

基于 Browserless Docker 容器和 MCP (Model Context Protocol) 的浏览器自动化系统，支持指纹浏览器和 Reddit 自动化操作。

## 项目结构

```
auto_browse/
├── docker-compose.yml          # Browserless Docker 配置
├── .env                        # 环境变量配置
├── profiles/                   # 浏览器指纹配置
│   └── profiles.json          # Profile 配置文件
├── mcp-server/                # Custom MCP Server
│   ├── server.js              # MCP Server 主文件
│   ├── config.js              # 配置管理
│   ├── profile-manager.js     # Profile 管理
│   ├── browser-controller.js  # 浏览器控制
│   ├── fingerprint.js         # 指纹注入脚本
│   └── package.json           # 依赖配置
├── scripts/                   # 辅助脚本
├── logs/                      # 日志目录
└── screenshots/               # 截图目录
```

## 快速开始

### 1. 启动 Browserless 容器

```bash
docker compose up -d
```

### 2. 检查容器状态

```bash
docker ps --filter "name=browserless"
```

### 3. 配置 Claude Code MCP

编辑 `~/.config/claude/claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "browserless-automation": {
      "command": "node",
      "args": ["/Users/tk/Desktop/auto_browse/mcp-server/server.js"],
      "env": {
        "BROWSERLESS_URL": "http://localhost:3000",
        "BROWSERLESS_TOKEN": "28b4ce454fb7feaa39d73ea1530c81dec2bab5148764c4ca34779af64d60a184"
      }
    }
  }
}
```

### 4. 重启 Claude Code

```bash
pkill claude && claude
```

## 可用的 MCP Tools

### list_profiles
列出所有可用的浏览器 profiles

### start_profile
启动指定的浏览器 profile，返回 CDP endpoint URL

参数：
- `profileId`: Profile ID (例如 "reddit_us_east_01")

### get_cdp_endpoint
获取活跃 profile 的 CDP endpoint URL

参数：
- `profileId`: Profile ID

### close_profile
关闭活跃的浏览器 profile

参数：
- `profileId`: Profile ID

### list_active_sessions
列出所有当前活跃的浏览器会话

## 使用示例

在 Claude Code 中执行：

```
列出所有可用的 profiles
```

```
启动 reddit_us_east_01 profile
```

```
获取 reddit_us_east_01 的 CDP endpoint
```

```
关闭 reddit_us_east_01 profile
```

## 配置说明

### 环境变量 (.env)

- `BROWSERLESS_TOKEN`: Browserless 访问令牌
- `BROWSERLESS_URL`: Browserless 服务地址
- `LOG_LEVEL`: 日志级别

### Profile 配置 (profiles/profiles.json)

每个 profile 包含：
- `id`: 唯一标识符
- `name`: 显示名称
- `active`: 是否启用
- `fingerprint`: 浏览器指纹配置
  - `userAgent`: User-Agent 字符串
  - `platform`: 平台标识
  - `timezone`: 时区
  - `screen`: 屏幕分辨率
  - `webgl`: WebGL 渲染器信息
- `proxy`: 代理配置（可选）
- `cookies`: Cookie 数据
- `localStorage`: LocalStorage 数据

## 故障排除

### Docker 容器无法启动

检查端口是否被占用：
```bash
lsof -i :3000
```

### MCP Server 连接失败

检查 Browserless 容器状态：
```bash
docker logs browserless
```

### 指纹未生效

查看浏览器控制台是否有 "Fingerprint injected successfully" 消息

## 下一步

1. 等待 Docker 镜像下载完成
2. 验证 Browserless 容器正常运行
3. 测试 MCP Server 连接
4. 开始使用自动化功能
