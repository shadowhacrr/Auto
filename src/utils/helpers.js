const config = require('../../config');
const db = require('./database');

// Extract user info from ctx
function getUserInfo(ctx) {
  const from = ctx.from;
  return {
    id: from.id,
    firstName: from.first_name,
    lastName: from.last_name || '',
    username: from.username || '',
    languageCode: from.language_code || 'en',
  };
}

// Check if user is owner
function isOwner(userId) {
  return userId === config.OWNER_ID;
}

// Check if user is verified
async function isVerified(userId) {
  const user = await db.getUser(userId);
  return user && user.verified === true;
}

// Check and update daily limits
async function checkLimit(userId, type, amount) {
  const user = await db.getUser(userId);
  if (!user) return { allowed: false, reason: 'User not found' };

  const today = new Date().toISOString().split('T')[0];
  const lastReset = user.lastReset || '';

  // Reset limits if new day
  if (lastReset !== today) {
    user.todayViewsUsed = 0;
    user.todayReactionsUsed = 0;
    user.lastReset = today;
    await db.saveUser(user);
  }

  const used = type === 'views' ? (user.todayViewsUsed || 0) : (user.todayReactionsUsed || 0);
  const limit = type === 'views' ? (user.dailyViewsLimit || config.DEFAULTS.DAILY_VIEWS_LIMIT) : (user.dailyReactionsLimit || config.DEFAULTS.DAILY_REACTIONS_LIMIT);

  // Owner has unlimited
  if (isOwner(userId)) {
    return { allowed: true, remaining: 999999 };
  }

  if (used + amount > limit) {
    return { allowed: false, remaining: limit - used, reason: 'Limit reached' };
  }

  return { allowed: true, remaining: limit - used };
}

// Update used limits
async function useLimit(userId, type, amount) {
  const user = await db.getUser(userId);
  if (!user) return;

  if (type === 'views') {
    user.todayViewsUsed = (user.todayViewsUsed || 0) + amount;
  } else {
    user.todayReactionsUsed = (user.todayReactionsUsed || 0) + amount;
  }
  await db.saveUser(user);
}

// Verify if user joined channels (best effort via checking membership)
async function verifyMembership(bot, userId) {
  const results = {
    telegramChannel: false,
    telegramGroup: false,
    youtube: false,
    whatsapp: false,
  };

  try {
    // Check Telegram channel membership
    const channelUsername = config.VERIFY.TELEGRAM_CHANNEL;
    if (channelUsername) {
      try {
        const chatMember = await bot.telegram.getChatMember(`@${channelUsername}`, userId);
        if (['member', 'administrator', 'creator'].includes(chatMember.status)) {
          results.telegramChannel = true;
        }
      } catch (e) {
        // Channel not accessible or user not member
      }
    }

    // Check Telegram group membership
    const groupUsername = config.VERIFY.TELEGRAM_GROUP;
    if (groupUsername) {
      try {
        const chatMember = await bot.telegram.getChatMember(`@${groupUsername}`, userId);
        if (['member', 'administrator', 'creator'].includes(chatMember.status)) {
          results.telegramGroup = true;
        }
      } catch (e) {
        // Group not accessible
      }
    }
  } catch (err) {
    console.error('Verification error:', err);
  }

  // YouTube and WhatsApp cannot be verified programmatically via Telegram bot
  // We trust user self-verification for these
  results.youtube = true;
  results.whatsapp = true;

  return results;
}

// Format numbers with commas
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Escape HTML in text
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Parse channel/group link
function parseTelegramLink(link) {
  if (!link) return null;

  // Handle @username
  if (link.startsWith('@')) {
    return { type: 'public', username: link.slice(1) };
  }

  // Handle t.me links
  const publicMatch = link.match(/t\.me\/(\w+)/);
  if (publicMatch) {
    return { type: 'public', username: publicMatch[1] };
  }

  // Handle private invite links
  const privateMatch = link.match(/t\.me\/\+([\w-]+)/);
  if (privateMatch) {
    return { type: 'private', inviteHash: privateMatch[1] };
  }

  return null;
}

// Delay function
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

module.exports = {
  getUserInfo,
  isOwner,
  isVerified,
  checkLimit,
  useLimit,
  verifyMembership,
  formatNumber,
  escapeHtml,
  parseTelegramLink,
  delay,
  generateId,
};
