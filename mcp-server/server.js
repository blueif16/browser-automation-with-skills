#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { CONFIG } from './config.js';
import { loadProfiles } from './profile-manager.js';
import { startBrowserProfile, closeBrowserProfile, getActiveSession, activeSessions } from './browser-controller.js';

const server = new Server({ # 创建 MCP Server 实例
  name: 'browserless-automation',
  version: '1.0.0'
}, {
  capabilities: {
    tools: {}
  }
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({ # 定义可用的工具列表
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

server.setRequestHandler(CallToolRequestSchema, async (request) => { # 处理工具调用
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      case 'list_profiles':
        const profiles = await loadProfiles();
        result = profiles.map(p => ({
          id: p.id,
          name: p.name,
          active: activeSessions.has(p.id),
          fingerprint: {
            userAgent: p.fingerprint.userAgent,
            timezone: p.fingerprint.timezone,
            platform: p.fingerprint.platform
          },
          proxy: p.proxy.enabled ? { server: p.proxy.server, enabled: true } : { enabled: false }
        }));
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

async function main() { # 启动 MCP Server
  console.error('Starting Browserless MCP Server...');
  console.error(`Browserless URL: ${CONFIG.browserlessUrl}`);
  console.error(`Profiles path: ${CONFIG.profilesPath}`);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('Browserless MCP Server is running');
}

main().catch(console.error);
