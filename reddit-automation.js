#!/usr/bin/env node

/**
 * Reddit Automation Script
 * 1. Start Browserless profile
 * 2. Connect to browser via Playwright
 * 3. Navigate to Reddit
 * 4. Extract newest 3 posts
 */

import { chromium } from 'playwright';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
const CONFIG = {
  browserlessUrl: 'http://localhost:3000',
  browserlessToken: '28b4ce454fb7feaa39d73ea1530c81dec2bab5148764c4ca34779af64d60a184',
  profileId: 'reddit_us_east_01'
};

// Start MCP Server
const serverPath = path.join(__dirname, 'mcp-server', 'server.js');
const mcpServer = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'inherit'],
  env: {
    ...process.env,
    BROWSERLESS_URL: CONFIG.browserlessUrl,
    BROWSERLESS_TOKEN: CONFIG.browserlessToken
  }
});

let messageId = 1;
let pendingRequests = new Map();

// Helper to send MCP request
function sendMCPRequest(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = messageId++;
    const request = {
      jsonrpc: '2.0',
      id,
      method,
      params
    };

    pendingRequests.set(id, { resolve, reject });
    mcpServer.stdin.write(JSON.stringify(request) + '\n');

    // Timeout after 30 seconds
    setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Request timeout'));
      }
    }, 30000);
  });
}

// Handle MCP responses
let buffer = '';
mcpServer.stdout.on('data', (data) => {
  buffer += data.toString();
  const lines = buffer.split('\n');
  buffer = lines.pop();

  for (const line of lines) {
    if (line.trim()) {
      try {
        const response = JSON.parse(line);
        if (response.id && pendingRequests.has(response.id)) {
          const { resolve, reject } = pendingRequests.get(response.id);
          pendingRequests.delete(response.id);

          if (response.error) {
            reject(new Error(response.error.message || 'MCP Error'));
          } else {
            resolve(response.result);
          }
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
  }
});

// Main automation function
async function main() {
  console.log('🚀 Starting Reddit Automation...\n');

  try {
    // Step 1: Initialize MCP Server
    console.log('📡 Initializing MCP Server...');
    await sendMCPRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'reddit-automation',
        version: '1.0.0'
      }
    });
    console.log('✅ MCP Server initialized\n');

    // Step 2: Start Browserless profile
    console.log(`🌐 Starting profile: ${CONFIG.profileId}...`);
    const startResult = await sendMCPRequest('tools/call', {
      name: 'start_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    const browserInfo = JSON.parse(startResult.content[0].text);
    console.log('✅ Browser started');
    console.log(`   Profile: ${browserInfo.profileId}`);
    console.log(`   User Agent: ${browserInfo.fingerprint.userAgent}`);
    console.log(`   Timezone: ${browserInfo.fingerprint.timezone}`);

    // Extract CDP URL
    const cdpUrl = browserInfo.cdpUrl.replace('http://', 'ws://').replace('https://', 'wss://');
    console.log(`   CDP URL: ${cdpUrl.substring(0, 60)}...\n`);

    // Step 3: Connect to browser via Playwright
    console.log('🔌 Connecting to browser via CDP...');
    const browser = await chromium.connectOverCDP(cdpUrl);
    const context = browser.contexts()[0];
    const page = context.pages()[0] || await context.newPage();
    console.log('✅ Connected to browser\n');

    // Step 4: Navigate to Reddit
    console.log('📍 Navigating to Reddit...');
    await page.goto('https://www.reddit.com/r/all/new/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });
    console.log('✅ Page loaded\n');

    // Wait for content to load
    console.log('⏳ Waiting for posts to load...');
    await page.waitForTimeout(3000);

    // Take screenshot
    await page.screenshot({ path: './screenshots/reddit-page.png' });
    console.log('✅ Screenshot saved\n');

    // Step 5: Extract newest 3 posts
    console.log('📊 Extracting newest posts...');
    const posts = await page.evaluate(() => {
      const postElements = document.querySelectorAll('[data-testid="post-container"]');
      const results = [];

      for (let i = 0; i < Math.min(3, postElements.length); i++) {
        const post = postElements[i];

        try {
          // Extract title
          const titleEl = post.querySelector('h3, [slot="title"]');
          const title = titleEl ? titleEl.textContent.trim() : 'No title';

          // Extract subreddit
          const subredditEl = post.querySelector('[data-click-id="subreddit"]');
          const subreddit = subredditEl ? subredditEl.textContent.trim() : 'Unknown';

          // Extract author
          const authorEl = post.querySelector('[data-click-id="user"]');
          const author = authorEl ? authorEl.textContent.trim() : 'Unknown';

          // Extract time
          const timeEl = post.querySelector('time');
          const timeAgo = timeEl ? timeEl.textContent.trim() : 'Unknown';
          const timestamp = timeEl ? timeEl.getAttribute('datetime') : null;

          // Extract link
          const linkEl = post.querySelector('a[slot="full-post-link"]');
          const link = linkEl ? linkEl.href : 'No link';

          // Extract vote count
          const voteEl = post.querySelector('[id^="vote-arrows"]');
          const votes = voteEl ? voteEl.textContent.trim() : '0';

          results.push({
            index: i + 1,
            title,
            subreddit,
            author,
            timeAgo,
            timestamp,
            link,
            votes
          });
        } catch (error) {
          console.error(`Error extracting post ${i + 1}:`, error.message);
        }
      }

      return results;
    });

    // Display results
    console.log('\n📋 Newest 3 Posts:\n');
    console.log('='.repeat(80));

    posts.forEach(post => {
      console.log(`\n${post.index}. ${post.title}`);
      console.log(`   Subreddit: ${post.subreddit}`);
      console.log(`   Author: ${post.author}`);
      console.log(`   Posted: ${post.timeAgo}`);
      console.log(`   Votes: ${post.votes}`);
      console.log(`   Link: ${post.link}`);
      if (post.timestamp) {
        console.log(`   Timestamp: ${post.timestamp}`);
      }
    });

    console.log('\n' + '='.repeat(80));

    // Step 6: Close browser
    console.log('\n🛑 Closing browser...');
    await browser.close();

    const closeResult = await sendMCPRequest('tools/call', {
      name: 'close_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    const closeInfo = JSON.parse(closeResult.content[0].text);
    console.log('✅ Browser closed');
    console.log(`   Duration: ${(closeInfo.duration / 1000).toFixed(2)}s\n`);

    console.log('🎉 Automation completed successfully!\n');

    // Exit
    mcpServer.kill();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);

    // Try to close browser
    try {
      await sendMCPRequest('tools/call', {
        name: 'close_profile',
        arguments: { profileId: CONFIG.profileId }
      });
    } catch (e) {
      // Ignore
    }

    mcpServer.kill();
    process.exit(1);
  }
}

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Interrupted by user');
  mcpServer.kill();
  process.exit(0);
});

// Start automation
main();
