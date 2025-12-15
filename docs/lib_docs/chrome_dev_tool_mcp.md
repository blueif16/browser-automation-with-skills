# 🔧 Chrome DevTools MCP - Complete Function Reference

## 📋 Overview

**Chrome DevTools MCP** is an official Model Context Protocol server that gives AI assistants direct control over Chrome browsers through the Chrome DevTools Protocol (CDP). Built on Puppeteer for reliability, it provides 26 professional tools for browser automation, debugging, and performance analysis.

**Key Architecture:**
- **CDP Layer**: Native Chrome debugging interface
- **Puppeteer**: Reliable automation with automatic waiting
- **MCP Protocol**: High-level tool interface for AI agents

---

## 🛠️ Tool Categories & Functions

### 1️⃣ Input Automation (8 Tools)

#### **click**
Click on page elements using accessibility tree UIDs.

```javascript
// Parameters
{
  uid: string,           // Element UID from take_snapshot
  button?: 'left' | 'right' | 'middle',  // Default: 'left'
  clickCount?: number,   // Default: 1
  delay?: number        // Delay between clicks in ms
}

// Example Usage
await chrome_devtools.click({ uid: "button-submit-123" });
await chrome_devtools.click({ 
  uid: "link-456", 
  button: "right",
  clickCount: 2 
});
```

**Best Practices:**
- Always get UIDs from `take_snapshot` first
- Puppeteer auto-waits for element to be clickable
- Use for buttons, links, checkboxes, any interactive elements

---

#### **fill**
Fill a single input field with text.

```javascript
// Parameters
{
  uid: string,          // Element UID
  value: string,        // Text to enter
  delay?: number       // Typing delay per character (ms)
}

// Example Usage
await chrome_devtools.fill({ 
  uid: "input-email-789",
  value: "user@example.com",
  delay: 50  // Human-like typing speed
});
```

**Human-like Typing:**
```javascript
// Variable typing speeds for realism
const delays = [30, 50, 80, 40, 60];
for (let i = 0; i < text.length; i++) {
  await fill({ 
    uid, 
    value: text[i], 
    delay: delays[i % delays.length] 
  });
}
```

---

#### **fill_form**
Fill multiple form fields intelligently in one operation.

```javascript
// Parameters
{
  fields: {
    [key: string]: string  // Field name/label → value
  }
}

// Example Usage
await chrome_devtools.fill_form({
  fields: {
    "Email": "user@example.com",
    "Password": "secure_pass123",
    "Username": "reddit_user01"
  }
});
```

**Auto-detection:**
- Matches by label text, placeholder, name, or ID
- Handles text inputs, textareas, selects, and checkboxes
- More efficient than multiple `fill` calls

---

#### **drag**
Perform drag-and-drop operations.

```javascript
// Parameters
{
  from_uid: string,     // Source element
  to_uid: string,       // Target element
  duration?: number     // Drag duration in ms
}

// Example Usage
await chrome_devtools.drag({
  from_uid: "draggable-item-1",
  to_uid: "drop-zone-2",
  duration: 500
});
```

---

#### **hover**
Trigger hover effects on elements.

```javascript
// Parameters
{
  uid: string          // Element UID
}

// Example Usage
await chrome_devtools.hover({ uid: "menu-dropdown-123" });
await sleep(500);  // Wait for dropdown animation
```

**Use Cases:**
- Reveal dropdown menus
- Trigger tooltips
- Test hover states
- Activate CSS transitions

---

#### **press_key**
Simulate keyboard input.

```javascript
// Parameters
{
  key: string,          // Key name (Enter, Tab, Escape, etc.)
  modifiers?: string[]  // ['Control', 'Shift', 'Alt', 'Meta']
}

// Example Usage
await chrome_devtools.press_key({ key: "Enter" });
await chrome_devtools.press_key({ 
  key: "s", 
  modifiers: ["Control"] 
});  // Ctrl+S
await chrome_devtools.press_key({ key: "Tab" });
```

**Common Keys:**
- Navigation: `Enter`, `Tab`, `Escape`, `Backspace`
- Arrows: `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`
- Special: `PageUp`, `PageDown`, `Home`, `End`
- Function: `F1` through `F12`

---

#### **upload_file**
Upload files to file input elements.

```javascript
// Parameters
{
  uid: string,          // File input UID
  filePaths: string[]   // Absolute paths to files
}

// Example Usage
await chrome_devtools.upload_file({
  uid: "file-input-456",
  filePaths: ["/path/to/image.png"]
});
```

---

#### **handle_dialog**
Respond to browser dialogs (alert, confirm, prompt).

```javascript
// Parameters
{
  accept: boolean,      // true = OK, false = Cancel
  promptText?: string   // Text for prompt dialogs
}

// Example Usage
await chrome_devtools.handle_dialog({ accept: true });
await chrome_devtools.handle_dialog({ 
  accept: true,
  promptText: "My Response" 
});
```

---

### 2️⃣ Navigation Automation (6 Tools)

#### **navigate_page**
Load a URL in the browser.

```javascript
// Parameters
{
  url: string,                    // Full URL with protocol
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle'
}

// Example Usage
await chrome_devtools.navigate_page({ 
  url: "https://www.reddit.com/r/programming" 
});

await chrome_devtools.navigate_page({
  url: "https://example.com",
  waitUntil: "networkidle"  // Wait for no network activity
});
```

**Wait States:**
- `load`: Wait for page load event (default)
- `domcontentloaded`: Wait for DOM ready
- `networkidle`: Wait for 500ms of no network activity

---

#### **new_page**
Create a new browser tab.

```javascript
// No parameters

// Example Usage
await chrome_devtools.new_page();
```

---

#### **list_pages**
Get all open tabs/pages.

```javascript
// No parameters
// Returns: Array of page objects

const pages = await chrome_devtools.list_pages();
// [{
//   id: "page-1",
//   url: "https://reddit.com",
//   title: "Reddit - Dive into anything"
// }]
```

---

#### **select_page**
Switch to a specific tab.

```javascript
// Parameters
{
  pageId: string        // Page ID from list_pages
}

// Example Usage
const pages = await chrome_devtools.list_pages();
await chrome_devtools.select_page({ 
  pageId: pages[0].id 
});
```

---

#### **close_page**
Close a specific tab.

```javascript
// Parameters
{
  pageId: string        // Page ID to close
}

// Example Usage
await chrome_devtools.close_page({ pageId: "page-2" });
```

---

#### **wait_for**
Wait for specific conditions before continuing.

```javascript
// Parameters
{
  timeout?: number,     // Max wait time in ms (default: 30000)
  condition?: string    // Condition type
}

// Example Usage
await chrome_devtools.wait_for({ timeout: 5000 });
await chrome_devtools.wait_for({ 
  timeout: 10000,
  condition: "networkidle" 
});
```

---

### 3️⃣ Emulation (2 Tools)

#### **emulate**
Simulate different devices and conditions.

```javascript
// Parameters
{
  device?: string,      // Device name (e.g., "iPhone 13")
  cpu?: number,         // CPU throttling (1 = no throttle, 6 = slow)
  network?: string      // 'Slow 3G', 'Fast 3G', '4G', etc.
}

// Example Usage
await chrome_devtools.emulate({ 
  device: "iPhone 13 Pro" 
});

await chrome_devtools.emulate({
  cpu: 4,
  network: "Slow 3G"
});
```

**Use Cases:**
- Test mobile responsiveness
- Simulate slow connections
- Performance testing under constraints

---

#### **resize_page**
Change viewport dimensions.

```javascript
// Parameters
{
  width: number,        // Viewport width in pixels
  height: number        // Viewport height in pixels
}

// Example Usage
await chrome_devtools.resize_page({ 
  width: 1920, 
  height: 1080 
});
await chrome_devtools.resize_page({ 
  width: 375, 
  height: 812  // iPhone X
});
```

---

### 4️⃣ Performance (3 Tools)

#### **performance_start_trace**
Begin recording performance data.

```javascript
// Parameters
{
  categories?: string[]  // Trace categories
}

// Example Usage
await chrome_devtools.performance_start_trace();
await chrome_devtools.performance_start_trace({
  categories: ["devtools.timeline", "v8.execute"]
});
```

---

#### **performance_stop_trace**
Stop recording and get trace data.

```javascript
// No parameters
// Returns: Performance trace JSON

const trace = await chrome_devtools.performance_stop_trace();
```

---

#### **performance_analyze_insight**
Analyze performance and get recommendations.

```javascript
// No parameters
// Returns: Performance insights with metrics and suggestions

const insights = await chrome_devtools.performance_analyze_insight();
// {
//   lcp: 2.4,  // Largest Contentful Paint
//   fid: 100,  // First Input Delay
//   cls: 0.1,  // Cumulative Layout Shift
//   recommendations: [...]
// }
```

**Common Issues Detected:**
- Render-blocking resources
- Large images
- Unused JavaScript
- Layout shift problems
- Slow server response

---

### 5️⃣ Network (2 Tools)

#### **list_network_requests**
Get all network requests made by the page.

```javascript
// Parameters
{
  filter?: {
    url?: string,       // Filter by URL pattern
    method?: string,    // 'GET', 'POST', etc.
    status?: number     // HTTP status code
  }
}

// Example Usage
const requests = await chrome_devtools.list_network_requests();

const failedRequests = await chrome_devtools.list_network_requests({
  filter: { status: 404 }
});

const apiCalls = await chrome_devtools.list_network_requests({
  filter: { url: "*api.reddit.com*" }
});
```

**Response Format:**
```javascript
[{
  url: "https://www.reddit.com/api/...",
  method: "POST",
  status: 200,
  responseTime: 245,
  requestHeaders: {...},
  responseHeaders: {...}
}]
```

---

#### **get_network_request**
Get details of a specific network request.

```javascript
// Parameters
{
  requestId: string     // Request ID from list_network_requests
}

// Example Usage
const request = await chrome_devtools.get_network_request({
  requestId: "req-123"
});
// Includes full headers, body, timing
```

---

### 6️⃣ Debugging (5 Tools)

#### **evaluate_script**
Execute JavaScript in the page context.

```javascript
// Parameters
{
  script: string,       // JavaScript code to run
  returnByValue?: boolean  // Return value vs. object reference
}

// Example Usage
// Get page data
const title = await chrome_devtools.evaluate_script({
  script: "document.title"
});

// Manipulate DOM
await chrome_devtools.evaluate_script({
  script: `
    document.querySelector('.upvote-button').style.border = '2px solid red';
  `
});

// Complex operations
const data = await chrome_devtools.evaluate_script({
  script: `
    Array.from(document.querySelectorAll('.post'))
      .map(el => ({
        title: el.querySelector('.title').textContent,
        votes: el.querySelector('.votes').textContent
      }))
  `,
  returnByValue: true
});
```

**Human-like Behaviors:**
```javascript
// Bezier curve mouse movement
await evaluate_script({
  script: `
    function moveMouseBezier(startX, startY, endX, endY, duration) {
      const steps = 20;
      const startTime = Date.now();
      
      function easeInOutCubic(t) {
        return t < 0.5 
          ? 4 * t * t * t 
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
      
      for (let i = 0; i <= steps; i++) {
        setTimeout(() => {
          const progress = easeInOutCubic(i / steps);
          const x = startX + (endX - startX) * progress;
          const y = startY + (endY - startY) * progress;
          
          const event = new MouseEvent('mousemove', {
            clientX: x,
            clientY: y,
            bubbles: true
          });
          document.elementFromPoint(x, y)?.dispatchEvent(event);
        }, (duration / steps) * i);
      }
    }
    
    moveMouseBezier(100, 100, 500, 300, 1000);
  `
});

// Variable typing speed
await evaluate_script({
  script: `
    async function humanType(element, text) {
      element.focus();
      for (let char of text) {
        element.value += char;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 
          Math.random() * 100 + 30  // 30-130ms per char
        ));
      }
    }
    
    const input = document.querySelector('#comment-input');
    humanType(input, 'Great insights!');
  `
});

// Random scrolling patterns
await evaluate_script({
  script: `
    function humanScroll(targetY) {
      const start = window.scrollY;
      const distance = targetY - start;
      const duration = 800 + Math.random() * 400;
      const startTime = Date.now();
      
      function animate() {
        const now = Date.now();
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        
        window.scrollTo(0, start + distance * eased);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      }
      
      animate();
    }
    
    humanScroll(300 + Math.random() * 200);
  `
});
```

---

#### **list_console_messages**
Get all console logs, warnings, and errors.

```javascript
// No parameters
// Returns: Array of console messages

const messages = await chrome_devtools.list_console_messages();
// [{
//   type: "error",
//   text: "Uncaught TypeError: Cannot read property...",
//   url: "https://example.com/script.js",
//   lineNumber: 42
// }]
```

**Message Types:**
- `log`, `info`, `debug`
- `warning`
- `error`

---

#### **get_console_message**
Get a specific console message by ID.

```javascript
// Parameters
{
  messageId: string     // Message ID from list_console_messages
}

// Example Usage
const msg = await chrome_devtools.get_console_message({
  messageId: "msg-456"
});
```

---

#### **take_screenshot**
Capture the current page view.

```javascript
// Parameters
{
  filePath?: string,    // Save location
  format?: 'png' | 'jpeg' | 'webp',
  quality?: number,     // JPEG quality (0-100)
  fullPage?: boolean    // Capture entire page
}

// Example Usage
await chrome_devtools.take_screenshot({ 
  filePath: "./reddit-loaded.png" 
});

await chrome_devtools.take_screenshot({
  filePath: "./full-page.png",
  format: "png",
  fullPage: true
});
```

---

#### **take_snapshot**
Get accessibility tree representation with UIDs.

```javascript
// Parameters
{
  verbose?: boolean     // Include all a11y info (default: false)
}

// Example Usage
const snapshot = await chrome_devtools.take_snapshot();

// Parse for specific elements
function findUpvoteButtons(snapshot) {
  return snapshot
    .split('\n')
    .filter(line => line.includes('upvote') || line.includes('Upvote'))
    .map(line => {
      const match = line.match(/uid=([^\s]+)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);
}

const upvoteUIDs = findUpvoteButtons(snapshot);
```

**Snapshot Format:**
```
Button uid=button-123 name="Upvote" role=button
Link uid=link-456 name="Comments (42)" role=link
TextBox uid=input-789 name="Write a comment..." role=textbox
```

---

## 🔧 Configuration Options

### Connection Methods

#### **Method 1: Auto-Launch (Default)**
Chrome DevTools MCP starts its own Chrome instance.

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["chrome-devtools-mcp@latest"]
    }
  }
}
```

---

#### **Method 2: WebSocket Connection (Browserless)**
Connect to existing Chrome via WebSocket.

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "chrome-devtools-mcp@latest",
        "--wsEndpoint=ws://localhost:3000/devtools/browser/xxx",
        "--wsHeaders={\"Authorization\":\"Bearer YOUR_TOKEN\"}"
      ]
    }
  }
}
```

**For Browserless Integration:**
```bash
# Get WebSocket endpoint from Browserless MCP
const browserInfo = await browserless_mcp.start_profile({
  profileId: "reddit_us_01"
});
// browserInfo.cdpUrl = "http://localhost:3000/..."

# Convert to WebSocket URL
const wsUrl = browserInfo.cdpUrl.replace('http://', 'ws://');

# Connect Chrome DevTools MCP
# (This happens automatically if configured)
```

---

#### **Method 3: Browser URL (Port Forwarding)**
Connect to Chrome's debug port.

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "chrome-devtools-mcp@latest",
        "--browserUrl=http://127.0.0.1:9222"
      ]
    }
  }
}
```

---

### Advanced Configuration Flags

```bash
# Headless mode (no UI)
--headless=true

# Isolated session (temp profile)
--isolated=true

# Custom Chrome executable
--executablePath=/path/to/chrome

# User data directory
--userDataDir=/path/to/profile

# Chrome channel
--channel=canary | beta | dev | stable

# Viewport size
--viewport=1920x1080

# Proxy server
--proxyServer=http://proxy.example.com:8080

# Accept insecure certs
--acceptInsecureCerts=true

# Additional Chrome args
--chromeArg=--disable-blink-features=AutomationControlled
--chromeArg=--disable-dev-shm-usage

# Category toggles
--categoryEmulation=false
--categoryPerformance=false
--categoryNetwork=false
```

**Example: Stealth Mode**
```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "chrome-devtools-mcp@latest",
        "--wsEndpoint=ws://localhost:3000/...",
        "--chromeArg=--disable-blink-features=AutomationControlled",
        "--chromeArg=--disable-features=IsolateOrigins,site-per-process"
      ]
    }
  }
}
```

---

## 🎯 Reddit Automation Workflow

### Complete Example: Upvote & Comment

```javascript
// Step 1: Get page snapshot
const snapshot = await chrome_devtools.take_snapshot();

// Step 2: Find upvote buttons
function findUpvoteButtons(snapshot) {
  const lines = snapshot.split('\n');
  return lines
    .filter(line => 
      line.toLowerCase().includes('upvote') &&
      (line.includes('Button') || line.includes('button'))
    )
    .map(line => {
      const match = line.match(/uid=([^\s]+)/);
      return match ? { uid: match[1], line } : null;
    })
    .filter(Boolean);
}

const upvoteButtons = findUpvoteButtons(snapshot);

// Step 3: Click upvote with delays
for (let i = 0; i < Math.min(3, upvoteButtons.length); i++) {
  await chrome_devtools.click({ 
    uid: upvoteButtons[i].uid 
  });
  
  // Random human-like delay (1-3 seconds)
  await new Promise(r => setTimeout(r, 
    1000 + Math.random() * 2000
  ));
}

// Step 4: Scroll naturally
await chrome_devtools.evaluate_script({
  script: `
    window.scrollBy({
      top: 200 + Math.random() * 200,
      behavior: 'smooth'
    });
  `
});

await new Promise(r => setTimeout(r, 1500));

// Step 5: Find comment input
const snapshot2 = await chrome_devtools.take_snapshot();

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

const commentUID = findCommentInput(snapshot2);

if (commentUID) {
  // Step 6: Click to focus
  await chrome_devtools.click({ uid: commentUID });
  await new Promise(r => setTimeout(r, 500));
  
  // Step 7: Type with human-like speed
  const comment = "Great insights! Thanks for sharing.";
  
  await chrome_devtools.evaluate_script({
    script: `
      async function typeHumanLike(selector, text) {
        const el = document.querySelector('[uid="${commentUID}"]');
        if (!el) return;
        
        el.focus();
        
        for (let char of text) {
          el.value += char;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          
          // Variable typing speed: 30-150ms per character
          const delay = 30 + Math.random() * 120;
          await new Promise(r => setTimeout(r, delay));
        }
      }
      
      typeHumanLike(null, "${comment}");
    `
  });
  
  // Step 8: Submit (try Enter key first)
  await new Promise(r => setTimeout(r, 1000));
  await chrome_devtools.press_key({ 
    key: "Enter",
    modifiers: ["Control"] 
  });
  
  // Or find and click submit button
  const snapshot3 = await chrome_devtools.take_snapshot();
  const submitButtons = snapshot3
    .split('\n')
    .filter(line => 
      line.toLowerCase().includes('comment') &&
      line.includes('Button')
    );
  
  if (submitButtons.length > 0) {
    const match = submitButtons[0].match(/uid=([^\s]+)/);
    if (match) {
      await chrome_devtools.click({ uid: match[1] });
    }
  }
}

// Step 9: Verify and screenshot
await new Promise(r => setTimeout(r, 2000));
await chrome_devtools.take_screenshot({ 
  filePath: "./reddit-final.png" 
});
```

---

## 🚨 Important Limitations

### Cross-Origin Content
- Cannot access iframes from different origins
- Some third-party content may be blocked

### Accessibility Tree
- Only exposes elements with accessibility roles
- Purely visual elements (decorative) may not appear
- Use `evaluate_script` for complex DOM queries

### Sandboxed Environments
- Chrome needs to create its own sandboxes
- Use `--browserUrl` or disable sandboxing in MCP client

### Data Privacy
- MCP client can access ALL browser data
- Avoid sensitive information (passwords, PII)
- Use isolated profiles for automation

### User Data Directory
- Default: `~/.cache/chrome-devtools-mcp/chrome-profile-stable`
- Persists between runs
- Use `--isolated=true` for ephemeral sessions

---

## 💡 Best Practices

### 1. Always Use Snapshots First
```javascript
// ❌ Bad: Guessing selectors
await click({ uid: "button-submit" });  // Might not exist

// ✅ Good: Get snapshot first
const snapshot = await take_snapshot();
const submitUID = findInSnapshot(snapshot, "submit");
if (submitUID) {
  await click({ uid: submitUID });
}
```

### 2. Add Human-like Delays
```javascript
// Random delays between actions
const randomDelay = () => 
  1000 + Math.random() * 2000;  // 1-3 seconds

await click({ uid: "upvote-1" });
await new Promise(r => setTimeout(r, randomDelay()));
await click({ uid: "upvote-2" });
```

### 3. Handle Errors Gracefully
```javascript
try {
  await navigate_page({ url: "https://reddit.com" });
  await wait_for({ timeout: 5000 });
} catch (error) {
  console.error("Navigation failed:", error);
  await take_screenshot({ filePath: "./error.png" });
}
```

### 4. Monitor Console for Errors
```javascript
const messages = await list_console_messages();
const errors = messages.filter(m => m.type === 'error');

if (errors.length > 0) {
  console.log("Page has errors:", errors);
}
```

### 5. Use Performance Insights
```javascript
await performance_start_trace();
await navigate_page({ url: "https://example.com" });
await wait_for({ timeout: 5000 });

const trace = await performance_stop_trace();
const insights = await performance_analyze_insight();

console.log("LCP:", insights.lcp);
console.log("Recommendations:", insights.recommendations);
```

---

## 📚 Additional Resources

- **Official Repo**: https://github.com/ChromeDevTools/chrome-devtools-mcp
- **NPM Package**: https://www.npmjs.com/package/chrome-devtools-mcp
- **Chrome DevTools Protocol**: https://chromedevtools.github.io/devtools-protocol/
- **Puppeteer Docs**: https://pptr.dev/
- **MCP Specification**: https://modelcontextprotocol.io/

---

## 🎉 Quick Reference Card

```
Navigation:     navigate_page, new_page, close_page
Interaction:    click, fill, fill_form, drag, hover
Input:          press_key, upload_file, handle_dialog
Inspection:     take_snapshot, take_screenshot
Debugging:      list_console_messages, evaluate_script
Network:        list_network_requests, get_network_request
Performance:    performance_start_trace, performance_stop_trace
Emulation:      emulate, resize_page
Management:     list_pages, select_page, wait_for
```

**Connection to Browserless:**
```bash
--wsEndpoint=ws://localhost:3000/devtools/browser/<id>
--wsHeaders='{"Authorization":"Bearer TOKEN"}'
```

**Essential Pattern:**
```javascript
1. take_snapshot()          → Get page structure
2. Find UIDs in snapshot    → Locate elements
3. click/fill using UIDs    → Interact
4. wait_for()              → Let page settle
5. take_screenshot()       → Verify result
```