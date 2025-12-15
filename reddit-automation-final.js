#!/usr/bin/env node

/**
 * Reddit Automation Script - Final Version
 * Optimized post extraction with accurate field parsing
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
  console.log('🚀 Reddit Automation - Getting Newest 3 Posts\n');

  try {
    // Initialize MCP
    await sendMCPRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'reddit-automation', version: '3.0.0' }
    });

    // Start profile
    console.log(`🌐 Starting browser profile...`);
    const startResult = await sendMCPRequest('tools/call', {
      name: 'start_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    const browserInfo = JSON.parse(startResult.content[0].text);
    const cdpUrl = browserInfo.cdpUrl.replace('http://', 'ws://').replace('https://', 'wss://');

    // Connect via Playwright
    const browser = await chromium.connectOverCDP(cdpUrl);
    const context = browser.contexts()[0];
    const page = context.pages()[0] || await context.newPage();
    console.log('✅ Browser connected\n');

    // Navigate to Reddit
    console.log('📍 Navigating to Reddit /r/all/new...');
    await page.goto('https://www.reddit.com/r/all/new/', {
      waitUntil: 'networkidle',
      timeout: 45000
    });

    await page.waitForTimeout(5000);
    console.log('✅ Page loaded\n');

    // Extract posts with improved logic
    console.log('📊 Extracting newest posts...\n');
    const posts = await page.evaluate(() => {
      const results = [];
      const postElements = document.querySelectorAll('shreddit-post');

      for (let i = 0; i < Math.min(3, postElements.length); i++) {
        const post = postElements[i];

        try {
          // Get post link to extract subreddit and post ID
          const postLink = post.querySelector('a[slot="full-post-link"]')?.href || '';
          const linkMatch = postLink.match(/\/r\/([^\/]+)\/comments\/([^\/]+)/);
          const subreddit = linkMatch ? `r/${linkMatch[1]}` : 'Unknown';
          const postId = linkMatch ? linkMatch[2] : '';

          // Extract title
          const titleEl = post.querySelector('h3, [slot="title"]');
          const title = titleEl ? titleEl.textContent.trim() : 'No title';

          // Extract author from the post element attributes or nested elements
          let author = 'Unknown';
          const authorAttr = post.getAttribute('author');
          if (authorAttr) {
            author = `u/${authorAttr}`;
          } else {
            // Try to find author link
            const authorLink = post.querySelector('a[href^="/user/"], a[href^="/u/"]');
            if (authorLink) {
              author = authorLink.textContent.trim();
            }
          }

          // Extract time
          const timeEl = post.querySelector('time');
          const timeAgo = timeEl ? timeEl.textContent.trim() : 'Unknown';
          const timestamp = timeEl ? timeEl.getAttribute('datetime') : null;

          // Extract score/votes
          let score = '0';
          const scoreAttr = post.getAttribute('score');
          if (scoreAttr) {
            score = scoreAttr;
          }

          // Extract comment count
          let comments = '0';
          const commentAttr = post.getAttribute('comment-count');
          if (commentAttr) {
            comments = commentAttr;
          }

          results.push({
            index: i + 1,
            title,
            subreddit,
            author,
            timeAgo,
            timestamp,
            score,
            comments,
            link: postLink,
            postId
          });
        } catch (error) {
          console.error(`Error extracting post ${i + 1}:`, error.message);
        }
      }

      return results;
    });

    // Take screenshot
    await page.screenshot({ path: './screenshots/reddit-final.png', fullPage: false });

    // Display results
    console.log('📋 Today\'s Newest 3 Posts from Reddit:\n');
    console.log('='.repeat(100));

    if (posts.length === 0) {
      console.log('\n⚠️  No posts found.\n');
    } else {
      posts.forEach(post => {
        console.log(`\n${post.index}. ${post.title}`);
        console.log(`   📍 Subreddit: ${post.subreddit}`);
        console.log(`   👤 Author: ${post.author}`);
        console.log(`   ⏰ Posted: ${post.timeAgo}`);
        console.log(`   👍 Score: ${post.score} | 💬 Comments: ${post.comments}`);
        console.log(`   🔗 Link: ${post.link}`);
        if (post.timestamp) {
          const date = new Date(post.timestamp);
          console.log(`   📅 Timestamp: ${date.toLocaleString('en-US', { timeZone: 'America/New_York' })}`);
        }
      });
    }

    console.log('\n' + '='.repeat(100));

    // Close browser
    console.log('\n🛑 Closing browser...');
    await browser.close();

    await sendMCPRequest('tools/call', {
      name: 'close_profile',
      arguments: { profileId: CONFIG.profileId }
    });

    console.log('✅ Browser closed\n');
    console.log('🎉 Automation completed successfully!\n');

    mcpServer.kill();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);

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
