#!/usr/bin/env node

/**
 * Reddit Automation Script v2
 * Improved post extraction with multiple selector strategies
 */

import { chromium } from 'playwright';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONFIG = {
  browserlessUrl: 'http://localhost:3000',
  browserlessToken: '28b4ce454fb7feaa39d73ea1530c81dec2bab5148764c4ca34779af64d60a184',
  profileId: 'reddit_us_east_01'
};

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

function sendMCPRequest(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = messageId++;
    const request = { jsonrpc: '2.0', id, method, params };
    pendingRequests.set(id, { resolve, reject });
    mcpServer.stdin.write(JSON.stringify(request) + '\n');
    setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Request timeout'));
      }
    }, 30000);
  });
}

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
      } catch (e) {}
    }
  }
});

async function main() {
  console.log('🚀 Starting Reddit Automation v2...\n');

  try {
    // Initialize MCP
    console.log('📡 Initializing MCP Server...');
    await sendMCPRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'reddit-automation', version: '2.0.0' }
    });
    console.log('✅ MCP Server initialized\n');

    // Start profile
    console.log(`🌐 Starting profile: ${CONFIG.profileId}...`);
    const startResult = await sendMCPRequest('tools/call', {
      name: 'start_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    const browserInfo = JSON.parse(startResult.content[0].text);
    console.log('✅ Browser started');
    console.log(`   Profile: ${browserInfo.profileId}`);
    console.log(`   Timezone: ${browserInfo.fingerprint.timezone}\n`);

    const cdpUrl = browserInfo.cdpUrl.replace('http://', 'ws://').replace('https://', 'wss://');

    // Connect via Playwright
    console.log('🔌 Connecting to browser...');
    const browser = await chromium.connectOverCDP(cdpUrl);
    const context = browser.contexts()[0];
    const page = context.pages()[0] || await context.newPage();
    console.log('✅ Connected\n');

    // Navigate to Reddit
    console.log('📍 Navigating to Reddit...');
    await page.goto('https://www.reddit.com/r/all/new/', {
      waitUntil: 'networkidle',
      timeout: 45000
    });
    console.log('✅ Page loaded\n');

    // Wait longer for dynamic content
    console.log('⏳ Waiting for posts to load...');
    await page.waitForTimeout(5000);

    // Debug: Check page structure
    console.log('🔍 Analyzing page structure...');
    const pageInfo = await page.evaluate(() => {
      return {
        title: document.title,
        url: window.location.href,
        bodyText: document.body.innerText.substring(0, 200),
        postContainers: document.querySelectorAll('[data-testid="post-container"]').length,
        shredditPosts: document.querySelectorAll('shreddit-post').length,
        articles: document.querySelectorAll('article').length,
        divPosts: document.querySelectorAll('div[id^="t3_"]').length
      };
    });

    console.log('   Page title:', pageInfo.title);
    console.log('   URL:', pageInfo.url);
    console.log('   Post containers found:', pageInfo.postContainers);
    console.log('   Shreddit posts found:', pageInfo.shredditPosts);
    console.log('   Articles found:', pageInfo.articles);
    console.log('   Div posts found:', pageInfo.divPosts);
    console.log('');

    // Take screenshot
    await page.screenshot({ path: './screenshots/reddit-page-v2.png', fullPage: false });
    console.log('✅ Screenshot saved\n');

    // Extract posts with multiple strategies
    console.log('📊 Extracting posts...');
    const posts = await page.evaluate(() => {
      const results = [];

      // Strategy 1: Try shreddit-post elements (new Reddit)
      let postElements = document.querySelectorAll('shreddit-post');

      // Strategy 2: Try article elements
      if (postElements.length === 0) {
        postElements = document.querySelectorAll('article');
      }

      // Strategy 3: Try div with id starting with t3_
      if (postElements.length === 0) {
        postElements = document.querySelectorAll('div[id^="t3_"]');
      }

      // Strategy 4: Try data-testid
      if (postElements.length === 0) {
        postElements = document.querySelectorAll('[data-testid="post-container"]');
      }

      console.log(`Found ${postElements.length} post elements`);

      for (let i = 0; i < Math.min(3, postElements.length); i++) {
        const post = postElements[i];

        try {
          // Try multiple selectors for each field
          let title = 'No title';
          let subreddit = 'Unknown';
          let author = 'Unknown';
          let timeAgo = 'Unknown';
          let link = 'No link';
          let votes = '0';

          // Extract title
          const titleSelectors = [
            'h3',
            '[slot="title"]',
            'a[data-click-id="body"]',
            '.title',
            '[id^="post-title"]'
          ];

          for (const selector of titleSelectors) {
            const el = post.querySelector(selector);
            if (el && el.textContent.trim()) {
              title = el.textContent.trim();
              break;
            }
          }

          // Extract subreddit
          const subredditSelectors = [
            '[data-click-id="subreddit"]',
            'a[href^="/r/"]',
            '.subreddit'
          ];

          for (const selector of subredditSelectors) {
            const el = post.querySelector(selector);
            if (el && el.textContent.trim()) {
              subreddit = el.textContent.trim();
              break;
            }
          }

          // Extract author
          const authorSelectors = [
            '[data-click-id="user"]',
            'a[href^="/user/"]',
            '.author'
          ];

          for (const selector of authorSelectors) {
            const el = post.querySelector(selector);
            if (el && el.textContent.trim()) {
              author = el.textContent.trim();
              break;
            }
          }

          // Extract time
          const timeEl = post.querySelector('time');
          if (timeEl) {
            timeAgo = timeEl.textContent.trim();
          }

          // Extract link
          const linkSelectors = [
            'a[slot="full-post-link"]',
            'a[data-click-id="body"]',
            'a[href*="/comments/"]'
          ];

          for (const selector of linkSelectors) {
            const el = post.querySelector(selector);
            if (el && el.href) {
              link = el.href;
              break;
            }
          }

          // Get all text content as fallback
          const allText = post.textContent.substring(0, 200);

          results.push({
            index: i + 1,
            title,
            subreddit,
            author,
            timeAgo,
            link,
            votes,
            preview: allText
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

    if (posts.length === 0) {
      console.log('\n⚠️  No posts found. The page structure might have changed.');
      console.log('   Check the screenshot at: ./screenshots/reddit-page-v2.png\n');
    } else {
      posts.forEach(post => {
        console.log(`\n${post.index}. ${post.title}`);
        console.log(`   Subreddit: ${post.subreddit}`);
        console.log(`   Author: ${post.author}`);
        console.log(`   Posted: ${post.timeAgo}`);
        console.log(`   Link: ${post.link}`);
        if (post.preview && post.title === 'No title') {
          console.log(`   Preview: ${post.preview}...`);
        }
      });
    }

    console.log('\n' + '='.repeat(80));

    // Close browser
    console.log('\n🛑 Closing browser...');
    await browser.close();

    const closeResult = await sendMCPRequest('tools/call', {
      name: 'close_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    const closeInfo = JSON.parse(closeResult.content[0].text);
    console.log('✅ Browser closed');
    console.log(`   Duration: ${(closeInfo.duration / 1000).toFixed(2)}s\n`);

    console.log('🎉 Automation completed!\n');

    mcpServer.kill();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);

    try {
      await sendMCPRequest('tools/call', {
        name: 'close_profile',
        arguments: { profileId: CONFIG.profileId }
      });
    } catch (e) {}

    mcpServer.kill();
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  console.log('\n\n⚠️  Interrupted');
  mcpServer.kill();
  process.exit(0);
});

main();
