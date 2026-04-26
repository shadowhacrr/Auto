// =========================================================
// BOT CONFIGURATION - EDIT THIS FILE WITH YOUR DETAILS
// =========================================================

module.exports = {
  // Telegram Bot Token (from @BotFather)
  BOT_TOKEN: process.env.BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE',

  // Owner Telegram ID (your personal Telegram numeric ID)
  // Get it from @userinfobot
  OWNER_ID: parseInt(process.env.OWNER_ID || '123456789'),

  // Verification Settings - 4 Required Joins
  VERIFY: {
    // 1. Telegram Channel (your channel username without @)
    TELEGRAM_CHANNEL: process.env.VERIFY_CHANNEL || 'your_channel',
    // 2. Telegram Group (your group username without @, or invite link)
    TELEGRAM_GROUP: process.env.VERIFY_GROUP || 'your_group',
    // 3. YouTube Channel (full URL or handle)
    YOUTUBE_CHANNEL: process.env.VERIFY_YOUTUBE || 'https://youtube.com/@yourchannel',
    // 4. WhatsApp Channel (invite link)
    WHATSAPP_CHANNEL: process.env.VERIFY_WHATSAPP || 'https://whatsapp.com/channel/yourchannel',
  },

  // Admin Contact Info (shown to user for recharge)
  ADMIN_CONTACT: {
    WHATSAPP_NUMBER: process.env.ADMIN_WHATSAPP || '+92XXXXXXXXXX',
    TELEGRAM_USERNAME: process.env.ADMIN_TELEGRAM || '@yourusername',
  },

  // Default Daily Limits
  DEFAULTS: {
    DAILY_VIEWS_LIMIT: 200,
    DAILY_REACTIONS_LIMIT: 200,
    MAX_PROJECTS_PER_USER: 5,
  },

  // Reaction Emoji Options (Telegram supported reactions)
  EMOJI_OPTIONS: [
    '👍', '❤', '🔥', '🥰', '👏', '😁', '🤔', '🤯', '😱', '🤬',
    '😢', '🎉', '🤩', '🤮', '💩', '🙏', '👌', '🕊', '🤡', '🥱',
    '🥴', '😍', '🐳', '❤‍🔥', '🌚', '🌭', '💯', '🤣', '⚡', '🍌',
    '🏆', '💔', '🤨', '😐', '🍓', '🍾', '💋', '🖕', '😈', '😴',
    '😭', '🤓', '👻', '👨‍💻', '👀', '🎃', '🙈', '😇', '😨', '🤝',
    '✍', '🤗', '🫡', '🎅', '🤪', '🗿', '☃', '💊', '🦄', '😘'
  ],

  // View Amount Options
  VIEW_OPTIONS: [50, 100, 200, 500, 1000, 2000, 5000],

  // Reaction Amount Options
  REACTION_OPTIONS: [10, 25, 50, 100, 200, 500],

  // Premium UI Settings
  UI: {
    BOT_NAME: '⚡ Boost Pro Bot',
    THEME_COLOR: '#FF6B6B',
    LOGO_EMOJI: '🚀',
  }
};
