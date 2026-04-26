const { Markup } = require('telegraf');
const config = require('../../config');

// Premium styled inline keyboards
const keyboards = {
  // Main menu keyboard
  mainMenu: (isVerified) => {
    if (!isVerified) {
      return Markup.inlineKeyboard([
        [Markup.button.callback('🔐 Verify & Start', 'verify_start')],
        [Markup.button.callback('👤 My Profile', 'my_profile')],
        [Markup.button.callback('📞 Contact Admin', 'contact_admin')],
      ]);
    }
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('➕ Add Project', 'add_project'),
        Markup.button.callback('📊 My Stats', 'my_stats'),
      ],
      [
        Markup.button.callback('📁 My Projects', 'my_projects'),
        Markup.button.callback('💰 Recharge', 'recharge'),
      ],
      [
        Markup.button.callback('🌟 Boost Store', 'boost_store'),
        Markup.button.callback('❓ Help', 'help_menu'),
      ],
    ]);
  },

  // Verification keyboard
  verifyMenu: () => {
    return Markup.inlineKeyboard([
      [
        Markup.button.url('📢 Telegram Channel', `https://t.me/${config.VERIFY.TELEGRAM_CHANNEL}`),
        Markup.button.url('👥 Telegram Group', `https://t.me/${config.VERIFY.TELEGRAM_GROUP}`),
      ],
      [
        Markup.button.url('▶️ YouTube Channel', config.VERIFY.YOUTUBE_CHANNEL),
        Markup.button.url('💬 WhatsApp Channel', config.VERIFY.WHATSAPP_CHANNEL),
      ],
      [Markup.button.callback('✅ I Have Joined All', 'check_verify')],
      [Markup.button.callback('🔙 Back', 'back_main')],
    ]);
  },

  // Admin keyboard
  adminMenu: () => {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('➕ Add Limit', 'admin_addlimit'),
        Markup.button.callback('👥 All Users', 'admin_users'),
      ],
      [
        Markup.button.callback('📁 All Projects', 'admin_projects'),
        Markup.button.callback('📊 Bot Stats', 'admin_stats'),
      ],
      [
        Markup.button.callback('📢 Broadcast', 'admin_broadcast'),
        Markup.button.callback('⚙️ Settings', 'admin_settings'),
      ],
      [Markup.button.callback('🔙 Back', 'back_main')],
    ]);
  },

  // Emoji selection keyboard
  emojiSelect: (selected = []) => {
    const buttons = [];
    const rowSize = 5;
    for (let i = 0; i < config.EMOJI_OPTIONS.length; i += rowSize) {
      const row = config.EMOJI_OPTIONS.slice(i, i + rowSize).map(emoji => {
        const isSelected = selected.includes(emoji);
        return Markup.button.callback(
          isSelected ? `✅ ${emoji}` : emoji,
          `select_emoji_${emoji}`
        );
      });
      buttons.push(row);
    }
    buttons.push([
      Markup.button.callback('✅ Done', 'emoji_done'),
      Markup.button.callback('🔙 Back', 'back_project'),
    ]);
    return Markup.inlineKeyboard(buttons);
  },

  // Views amount keyboard
  viewsAmount: () => {
    const buttons = [];
    const rowSize = 3;
    for (let i = 0; i < config.VIEW_OPTIONS.length; i += rowSize) {
      const row = config.VIEW_OPTIONS.slice(i, i + rowSize).map(amount =>
        Markup.button.callback(`${amount} 👁`, `select_views_${amount}`)
      );
      buttons.push(row);
    }
    buttons.push([
      Markup.button.callback('✅ Confirm', 'views_confirm'),
      Markup.button.callback('🔙 Back', 'back_project'),
    ]);
    return Markup.inlineKeyboard(buttons);
  },

  // Reactions amount keyboard
  reactionsAmount: () => {
    const buttons = [];
    const rowSize = 3;
    for (let i = 0; i < config.REACTION_OPTIONS.length; i += rowSize) {
      const row = config.REACTION_OPTIONS.slice(i, i + rowSize).map(amount =>
        Markup.button.callback(`${amount} ❤`, `select_reactions_${amount}`)
      );
      buttons.push(row);
    }
    buttons.push([
      Markup.button.callback('✅ Confirm', 'reactions_confirm'),
      Markup.button.callback('🔙 Back', 'back_project'),
    ]);
    return Markup.inlineKeyboard(buttons);
  },

  // Project type selection
  projectType: () => {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('📢 Channel', 'project_channel'),
        Markup.button.callback('👥 Group', 'project_group'),
      ],
      [Markup.button.callback('🔙 Cancel', 'back_main')],
    ]);
  },

  // Recharge keyboard
  rechargeMenu: () => {
    return Markup.inlineKeyboard([
      [Markup.button.url('📱 WhatsApp Admin', `https://wa.me/${config.ADMIN_CONTACT.WHATSAPP_NUMBER.replace('+', '')}`)],
      [Markup.button.url('💬 Telegram Admin', `https://t.me/${config.ADMIN_CONTACT.TELEGRAM_USERNAME.replace('@', '')}`)],
      [Markup.button.callback('🔙 Back', 'back_main')],
    ]);
  },

  // Contact admin
  contactAdmin: () => {
    return Markup.inlineKeyboard([
      [Markup.button.url('📱 WhatsApp', `https://wa.me/${config.ADMIN_CONTACT.WHATSAPP_NUMBER.replace('+', '')}`)],
      [Markup.button.url('💬 Telegram', `https://t.me/${config.ADMIN_CONTACT.TELEGRAM_USERNAME.replace('@', '')}`)],
      [Markup.button.callback('🔙 Back', 'back_main')],
    ]);
  },

  // Cancel action
  cancelAction: () => {
    return Markup.inlineKeyboard([
      [Markup.button.callback('❌ Cancel', 'cancel_action')],
    ]);
  },

  // Projects list actions
  projectActions: (projectId) => {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('▶️ Start Boost', `start_boost_${projectId}`),
        Markup.button.callback('🗑 Delete', `delete_project_${projectId}`),
      ],
      [Markup.button.callback('🔙 Back', 'my_projects')],
    ]);
  },

  // Back button
  backButton: (callback = 'back_main') => {
    return Markup.inlineKeyboard([
      [Markup.button.callback('🔙 Back', callback)],
    ]);
  },

  // Boost store
  boostStore: () => {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('👁 Buy Views', 'buy_views'),
        Markup.button.callback('❤ Buy Reactions', 'buy_reactions'),
      ],
      [Markup.button.callback('🔙 Back', 'back_main')],
    ]);
  },

  // Confirm project save
  confirmProject: () => {
    return Markup.inlineKeyboard([
      [Markup.button.callback('✅ Done - Save & Start', 'save_project')],
      [Markup.button.callback('🔙 Back', 'back_project')],
    ]);
  },

  // Confirm delete
  confirmDelete: (projectId) => {
    return Markup.inlineKeyboard([
      [
        Markup.button.callback('✅ Yes, Delete', `confirm_delete_${projectId}`),
        Markup.button.callback('❌ No, Keep', `my_projects`),
      ],
    ]);
  },
};

// Premium text formatting helpers
const texts = {
  welcome: (name) => `
🌟 <b>Welcome to ${config.UI.BOT_NAME}</b> 🌟

Hi <b>${name}</b>! 👋

I am your premium auto boost bot. I can help you:
• 📈 <b>Boost Views</b> on your channels/groups
• ❤ <b>Send Reactions</b> automatically to posts
• 🚀 <b>Promote</b> your content organically

${config.UI.LOGO_EMOJI} <i>To get started, please verify your account by joining our required channels.</i>
`,

  verifyRequired: `
🔐 <b>Verification Required</b>

Please join ALL 4 channels below to unlock the bot:

1️⃣ <b>Telegram Channel</b> - @${config.VERIFY.TELEGRAM_CHANNEL}
2️⃣ <b>Telegram Group</b> - @${config.VERIFY.TELEGRAM_GROUP}
3️⃣ <b>YouTube Channel</b> - Link provided
4️⃣ <b>WhatsApp Channel</b> - Link provided

⚠️ <i>You MUST join all channels before clicking "I Have Joined All"</i>
`,

  alreadyVerified: `
✅ <b>You are already verified!</b>

You now have full access to all bot features.
Use the menu below to navigate.
`,

  verificationSuccess: `
🎉 <b>Verification Successful!</b>

✅ You have been verified and unlocked full access.

🎁 <b>Welcome Bonus:</b>
• 👁 ${config.DEFAULTS.DAILY_VIEWS_LIMIT} Daily Views
• ❤ ${config.DEFAULTS.DAILY_REACTIONS_LIMIT} Daily Reactions

Let's start boosting! 🚀
`,

  verificationFailed: `
❌ <b>Verification Failed!</b>

It seems you haven't joined all required channels yet.

Please make sure to:
• Join ALL 4 channels/groups
• Your profile must be public (or bot can't verify)
• Try again after joining
`,

  addProjectIntro: `
📁 <b>Add New Project</b>

Choose your project type:
• 📢 <b>Channel</b> - Boost channel posts
• 👥 <b>Group</b> - Boost group messages

<i>Remember: You must add me as an ADMIN to your channel/group for reactions to work!</i>
`,

  sendLink: (type) => `
🔗 <b>Send ${type} Link</b>

Please send me the link or username of your ${type.toLowerCase()}.

Examples:
• https://t.me/yourchannel
• @yourchannel
• https://t.me/+abc123 (private group)

<i>Bot needs to be an admin in this ${type.toLowerCase()} to send reactions.</i>
`,

  selectEmoji: `
❤ <b>Select Reaction Emoji</b>

Choose the emoji you want to be sent as reactions:

<i>Click on emoji to select/deselect. You can select multiple.</i>
<i>Click Done when finished.</i>
`,

  selectViews: (limit) => `
👁 <b>Select Views Amount</b>

Choose how many views you want to boost:

<i>Available daily limit: ${limit} views</i>
`,

  selectReactions: (limit) => `
❤ <b>Select Reactions Amount</b>

Choose how many reactions you want to send:

<i>Available daily limit: ${limit} reactions</i>
`,

  projectSummary: (project) => `
📋 <b>Project Summary</b>

🔗 <b>Target:</b> ${project.link}
📌 <b>Type:</b> ${project.type.toUpperCase()}
❤ <b>Reactions:</b> ${project.emojis?.join(' ') || 'None'}
👁 <b>Views:</b> ${project.views || 0}
❤ <b>Reactions Count:</b> ${project.reactions || 0}

✅ Click <b>Done</b> to save this project and start boosting automatically.
`,

  myStats: (user, stats) => {
    const usedViews = stats?.todayViews || 0;
    const usedReactions = stats?.todayReactions || 0;
    const totalViews = stats?.totalViewsDelivered || 0;
    const totalReactions = stats?.totalReactionsDelivered || 0;
    const projects = stats?.totalProjects || 0;

    return `
📊 <b>My Statistics</b>

👤 <b>User:</b> ${user.firstName || 'User'} ${user.lastName || ''}
🆔 <b>ID:</b> <code>${user.id}</code>
📅 <b>Joined:</b> ${new Date(user.createdAt).toLocaleDateString()}

━━━━━━━━━━━━━━━
📊 <b>Daily Usage</b>
👁 Views Used: <b>${usedViews}</b> / <b>${user.dailyViewsLimit}</b>
❤ Reactions Used: <b>${usedReactions}</b> / <b>${user.dailyReactionsLimit}</b>

━━━━━━━━━━━━━━━
🌟 <b>Total Delivered</b>
👁 Total Views: <b>${totalViews}</b>
❤ Total Reactions: <b>${totalReactions}</b>
📁 Total Projects: <b>${projects}</b>

━━━━━━━━━━━━━━━
💰 <b>Status:</b> ${user.isPremium ? '⭐ PREMIUM' : '🆓 Free'}
    `;
  },

  rechargeInfo: () => `
💰 <b>Recharge & Increase Limits</b>

Want more daily views and reactions?
Contact admin to recharge your account!

📱 <b>WhatsApp:</b> ${config.ADMIN_CONTACT.WHATSAPP_NUMBER}
💬 <b>Telegram:</b> ${config.ADMIN_CONTACT.TELEGRAM_USERNAME}

💵 <b>Pricing:</b>
• ₹100 = +500 Views/Day
• ₹200 = +1500 Views/Day
• ₹500 = +5000 Views/Day + Premium Badge

<i>Payment methods: UPI, PayTM, Bank Transfer</i>
`,

  adminStats: (users, projects, stats) => `
📊 <b>Bot Admin Statistics</b>

👥 <b>Total Users:</b> ${users.length}
📁 <b>Total Projects:</b> ${projects.length}
👁 <b>Total Views Sent:</b> ${stats?.totalViews || 0}
❤ <b>Total Reactions:</b> ${stats?.totalReactions || 0}

⚡ <b>Bot Status:</b> 🟢 Online
📅 <b>Date:</b> ${new Date().toLocaleDateString()}
`,

  help: `
❓ <b>How to Use ${config.UI.BOT_NAME}</b>

<b>1. Verification</b>
Join all 4 required channels to unlock the bot.

<b>2. Add Project</b>
• Click "Add Project"
• Send your channel/group link
• Select reaction emoji
• Choose views/reactions amount
• Click Done

<b>3. Admin Rights</b>
You MUST add the bot as an ADMIN to your channel/group.
Without admin rights, reactions cannot be sent.

<b>4. Daily Limits</b>
Free users get daily limits. Contact admin to recharge.

<b>5. Auto Boost</b>
Once project is added, bot will auto-detect new posts and boost them.

<b>Commands:</b>
/start - Start the bot
/addlimit [ID] [AMOUNT] - Admin only: add limit to user
/help - Show this help
`,

  projectSaved: (project) => `
✅ <b>Project Saved Successfully!</b>

🔗 <b>Target:</b> ${project.link}
❤ <b>Reactions:</b> ${project.emojis?.join(' ') || 'None'}
👁 <b>Views:</b> ${project.views || 0}

🚀 <b>Auto-boost is now active!</b>
The bot will automatically boost new posts in your ${project.type}.

<i>Note: Make sure the bot is an admin in your ${project.type} with these permissions:
• Post Messages
• Edit Messages
• Delete Messages
• Invite Members</i>
`,

  limitReached: (type) => `
⚠️ <b>Daily ${type} Limit Reached!</b>

You have used your daily limit.

💰 <b>Want more?</b> Recharge your account!
Contact admin for limit increase.
`,

  noProjects: `
📁 <b>No Projects Found</b>

You haven't added any projects yet.

Click "➕ Add Project" to get started!
`,

  projectsList: (projects) => {
    let text = '📁 <b>Your Projects</b>\n\n';
    projects.forEach((p, i) => {
      text += `${i + 1}. ${p.type === 'channel' ? '📢' : '👥'} <b>${p.link}</b>\n`;
      text += `   ❤ ${p.emojis?.join(' ') || 'None'} | 👁 ${p.views || 0}\n\n`;
    });
    return text;
  },

  ownerOnly: `
⛔ <b>Owner Only Command</b>

This command is restricted to the bot owner.
`,

  addLimitSuccess: (userId, limit) => `
✅ <b>Limit Updated!</b>

User ID: <code>${userId}</code>
New Daily Limit: <b>${limit}</b>

The user can now use up to ${limit} views/reactions per day.
`,

  limitInfo: (user) => `
💳 <b>Your Current Limits</b>

👁 <b>Daily Views:</b> ${user.dailyViewsLimit || 200}
❤ <b>Daily Reactions:</b> ${user.dailyReactionsLimit || 200}
📁 <b>Max Projects:</b> ${user.maxProjects || 5}

<i>Limits reset every day at midnight (UTC)</i>
`,
};

module.exports = { keyboards, texts };
