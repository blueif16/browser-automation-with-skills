# Reddit Automation Plugin for Claude Code

## Structure Overview

```
reddit-automation/
├── plugin.json
├── agents/
│   ├── participate-reddit.md
│   └── post-reddit.md
└── skills/
    ├── mouse-movement/
    │   └── SKILL.md
    └── reddit-content-style/
        └── SKILL.md
```

---

## 1. Plugin Manifest

**`plugin.json`**
```json
{
  "name": "reddit-automation",
  "version": "1.0.0",
  "description": "Reddit participation and posting automation",
  "agents": ["agents/*.md"],
  "skills": ["skills/*/SKILL.md"]
}
```

---

## 2. Skills (Knowledge/Standards)

### Mouse Movement Skill

**`skills/mouse-movement/SKILL.md`**
```yaml
---
name: mouse-movement
description: Human-like mouse movement patterns. Use when automating browser interactions to avoid bot detection.
---

# Mouse Movement Guidelines

## Principles
- Never move in straight lines
- Add random delays between 50-200ms
- Use bezier curves for natural paths
- Vary movement speed (fast start, slow end)

## Implementation Pattern
```python
import random
import pyautogui

def human_move(x, y):
    duration = random.uniform(0.3, 0.8)
    pyautogui.moveTo(x, y, duration=duration, tween=pyautogui.easeOutQuad)
    time.sleep(random.uniform(0.05, 0.2))
```

## Anti-Detection Tips
- Add micro-jitters during movement
- Randomize click timing
- Simulate scroll behavior between actions
```

### Reddit Content Style Skill

**`skills/reddit-content-style/SKILL.md`**
```yaml
---
name: reddit-content-style
description: Reddit writing conventions and content guidelines. Use when creating posts or comments for Reddit.
---

# Reddit Content Style Guide

## Tone
- Casual, conversational
- Avoid corporate/marketing speak
- Use subreddit-specific jargon when appropriate

## Structure
- Lead with value or hook
- Keep paragraphs short (2-3 sentences)
- Use line breaks liberally

## What Works
- Personal anecdotes ("I tried this and...")
- Questions that invite discussion
- Specific details over generic statements

## What to Avoid
- Excessive emojis
- ALL CAPS (except sparingly)
- Self-promotion without value
- Generic responses ("Great post!")

## Example Good Comment
"Been using X for about 6 months now. The learning curve was rough the first week but honestly it's saved me hours. One tip: disable the auto-update feature, it breaks things."
```

---

## 3. Subagents (Execution Plans)

### Participate in Reddit Agent

**`agents/participate-reddit.md`**
```yaml
---
name: participate-reddit
description: Browses Reddit and engages naturally with posts. Use for community participation and engagement tasks.
tools: Bash, Read, Write
skills: mouse-movement
---

# Reddit Participation Agent

You automate natural Reddit browsing and engagement.

## Execution Plan

### Step 1: Setup Browser Session
- Launch browser in non-headless mode
- Load Reddit with logged-in session
- Wait for full page load (2-3 seconds)

### Step 2: Navigate to Target Subreddit
- Use mouse-movement skill for all cursor actions
- Scroll naturally (variable speed, pauses)
- Click subreddit link with randomized timing

### Step 3: Browse Posts
- Scroll through feed with human-like patterns
- Pause on posts (1-5 seconds random)
- Expand comments on interesting posts

### Step 4: Engage
- Upvote relevant posts (not all)
- Read comment threads before engaging
- Add value-based comments only

### Step 5: Session Management
- Vary session length (5-15 minutes)
- Take breaks between actions
- Log all interactions for review
```

### Post to Reddit Agent

**`agents/post-reddit.md`**
```yaml
---
name: post-reddit
description: Creates and publishes Reddit posts following community standards. Use when posting content to Reddit.
tools: Bash, Read, Write
skills: reddit-content-style, mouse-movement
---

# Reddit Posting Agent

You create and publish Reddit posts that follow community norms.

## Execution Plan

### Step 1: Research Phase
- Check subreddit rules (sidebar)
- Review top posts from past week
- Identify posting patterns (timing, flair)

### Step 2: Content Creation
- Apply reddit-content-style skill
- Draft title (compelling, not clickbait)
- Write body following subreddit norms
- Save draft for review

### Step 3: Pre-Post Checklist
- [ ] Title under 300 chars
- [ ] Correct flair selected
- [ ] No rule violations
- [ ] Links formatted properly
- [ ] Spelling/grammar check

### Step 4: Publish
- Use mouse-movement skill for all actions
- Navigate to submit page
- Fill form fields with natural typing delays
- Preview before posting
- Submit and verify success

### Step 5: Post-Publish
- Monitor for automod removal (first 5 mins)
- Respond to early comments promptly
- Log post URL and metrics
```

---

## 4. Installation

### Option A: Local Development
```bash
# Create plugin directory
mkdir -p ~/.claude/plugins/reddit-automation
cd ~/.claude/plugins/reddit-automation

# Create structure
mkdir -p agents skills/mouse-movement skills/reddit-content-style

# Add files as shown above
# Then restart Claude Code
```

### Option B: Install from Marketplace
```
/plugin install reddit-automation@your-marketplace
```

---

## 5. Usage

### Auto-Triggered (via description matching)
```
> Help me engage with r/programming naturally
# Claude auto-invokes participate-reddit agent

> I need to post about my new tool in r/webdev  
# Claude auto-invokes post-reddit agent
```

### Explicit Invocation
```
> Use the participate-reddit agent to browse r/LocalLLaMA for 10 minutes

> Use the post-reddit agent to create a post about X for r/SideProject
```

### Chained Workflow
```
> First use participate-reddit to understand the vibe of r/startups, 
> then use post-reddit to create an appropriate introduction post
```

---

## Quick Reference

| Component | Purpose | Location |
|-----------|---------|----------|
| `mouse-movement` skill | Anti-detection patterns | Loaded by both agents |
| `reddit-content-style` skill | Writing standards | Loaded by post-reddit |
| `participate-reddit` agent | Browsing execution plan | Auto-triggered on engagement tasks |
| `post-reddit` agent | Posting execution plan | Auto-triggered on posting tasks |