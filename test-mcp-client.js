#!/usr/bin/env node

/**
 * Simple MCP Client to test Browserless MCP Server
 * This script tests the basic functionality of the MCP server
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Start MCP Server as subprocess
const serverPath = path.join(__dirname, 'mcp-server', 'server.js');
const server = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: {
    ...process.env,
    BROWSERLESS_URL: 'http://localhost:3000',
    BROWSERLESS_TOKEN: '28b4ce454fb7feaa39d73ea1530c81dec2bab5148764c4ca34779af64d60a184'
  }
});

let messageId = 1;

// Helper to send JSON-RPC request
function sendRequest(method, params = {}) {
  const request = {
    jsonrpc: '2.0',
    id: messageId++,
    method,
    params
  };

  console.log('\n📤 Sending request:', JSON.stringify(request, null, 2));
  server.stdin.write(JSON.stringify(request) + '\n');
}

// Handle server responses
let buffer = '';
server.stdout.on('data', (data) => {
  buffer += data.toString();

  // Try to parse complete JSON messages
  const lines = buffer.split('\n');
  buffer = lines.pop(); // Keep incomplete line in buffer

  for (const line of lines) {
    if (line.trim()) {
      try {
        const response = JSON.parse(line);
        console.log('\n📥 Received response:', JSON.stringify(response, null, 2));

        // Handle specific responses
        if (response.result && response.id === 2) {
          // list_profiles response
          console.log('\n✅ Available profiles:', response.result.content[0].text);
        } else if (response.result && response.id === 3) {
          // start_profile response
          const result = JSON.parse(response.result.content[0].text);
          console.log('\n✅ Browser started!');
          console.log('   Profile ID:', result.profileId);
          console.log('   CDP URL:', result.cdpUrl);
          console.log('   User Agent:', result.fingerprint.userAgent);

          // Test get_cdp_endpoint
          setTimeout(() => {
            sendRequest('tools/call', {
              name: 'get_cdp_endpoint',
              arguments: { profileId: result.profileId }
            });
          }, 2000);

          // Close profile after 5 seconds
          setTimeout(() => {
            sendRequest('tools/call', {
              name: 'close_profile',
              arguments: { profileId: result.profileId }
            });
          }, 5000);

          // Exit after 7 seconds
          setTimeout(() => {
            console.log('\n✅ Test completed successfully!');
            server.kill();
            process.exit(0);
          }, 7000);
        }
      } catch (e) {
        // Not a complete JSON message yet
      }
    }
  }
});

server.on('error', (error) => {
  console.error('❌ Server error:', error);
  process.exit(1);
});

server.on('exit', (code) => {
  console.log(`\n🛑 Server exited with code ${code}`);
});

// Test sequence
console.log('🚀 Starting MCP Server test...\n');

// 1. Initialize
setTimeout(() => {
  sendRequest('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: {
      name: 'test-client',
      version: '1.0.0'
    }
  });
}, 1000);

// 2. List tools
setTimeout(() => {
  sendRequest('tools/list');
}, 2000);

// 3. List profiles
setTimeout(() => {
  sendRequest('tools/call', {
    name: 'list_profiles',
    arguments: {}
  });
}, 3000);

// 4. Start a profile
setTimeout(() => {
  sendRequest('tools/call', {
    name: 'start_profile',
    arguments: { profileId: 'reddit_us_east_01' }
  });
}, 4000);

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Interrupted by user');
  server.kill();
  process.exit(0);
});
