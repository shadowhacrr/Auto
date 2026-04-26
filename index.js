const { Telegraf } = require('telegraf');
const config = require('./config');
const db = require('./src/utils/database');

// Import handlers
const registerStartHandler = require('./src/handlers/start');
const registerVerifyHandler = require('./src/handlers/verify');
const registerProjectHandler = require('./src/handlers/project');
const registerAdminHandler = require('./src/handlers/admin');
const registerStatsHandler = require('./src/handlers/stats');
const registerRechargeHandler = require('./src/handlers/recharge');

// Services
const { processNewPost } = require('./src/services/reactionSender');

async function startBot() {
  console.log('🚀 Initializing database...');
  await db.initDB();

  console.log('🤖 Starting bot...');
  const bot = new Telegraf(config.BOT_TOKEN);

  // Get bot info
  bot.telegram.getMe().then((botInfo) => {
    bot.botInfo = botInfo;
    console.log(`✅ Bot connected: @${botInfo.username}`);
  }).catch((err) => {
    console.error('❌ Failed to connect bot:', err.message);
    console.error('Please check your BOT_TOKEN in config.js or .env file');
    process.exit(1);
  });

  // Middleware: Log all updates
  bot.use((ctx, next) => {
    if (ctx.from) {
      // console.log(`[${new Date().toISOString()}] ${ctx.from.id} @${ctx.from.username || 'N/A'} - ${ctx.updateType}`);
    }
    return next();
  });

  // Register all handlers
  registerStartHandler(bot);
  registerVerifyHandler(bot);
  registerProjectHandler(bot);
  registerAdminHandler(bot);
  registerStatsHandler(bot);
  registerRechargeHandler(bot);

  // Auto-boost: Listen for channel/group posts
  bot.on('channel_post', async (ctx) => {
    try {
      const chatId = ctx.channelPost.chat.id;
      const messageId = ctx.channelPost.message_id;
      const chatUsername = ctx.channelPost.chat.username;

      // Find matching active projects
      const allProjects = await db.getAllProjects();
      const matchingProjects = allProjects.filter(p => {
        if (!p.active) return false;
        if (p.type !== 'channel') return false;
        // Match by username or invite link
        if (chatUsername && p.link.includes(chatUsername)) return true;
        // For private channels, we can't match by username - would need stored chat ID
        return false;
      });

      for (const project of matchingProjects) {
        if (project.emojis && project.emojis.length > 0 && project.reactions > 0) {
          // Check limit
          const user = await db.getUser(project.userId);
          if (!user) continue;

          const today = new Date().toISOString().split('T')[0];
          if (user.lastReset !== today) {
            user.todayViewsUsed = 0;
            user.todayReactionsUsed = 0;
            user.lastReset = today;
            await db.saveUser(user);
          }

          const reactionLimit = user.dailyReactionsLimit || 200;
          const usedReactions = user.todayReactionsUsed || 0;

          // Skip if limit reached (unless owner)
          if (usedReactions >= reactionLimit && project.userId !== config.OWNER_ID) continue;

          const reactionsToSend = Math.min(project.reactions, reactionLimit - usedReactions);
          if (reactionsToSend <= 0) continue;

          const result = await processNewPost(bot, project, ctx.channelPost);

          // Update stats
          if (result.reactionsSent > 0) {
            user.todayReactionsUsed = (user.todayReactionsUsed || 0) + result.reactionsSent;
            await db.saveUser(user);

            const stats = await db.getUserStats(project.userId) || {};
            await db.saveUserStats(project.userId, {
              todayReactions: (stats.todayReactions || 0) + result.reactionsSent,
              totalReactionsDelivered: (stats.totalReactionsDelivered || 0) + result.reactionsSent,
            });

            // Update global stats
            const gStats = await db.getStats();
            await db.updateStats({
              totalReactions: (gStats.totalReactions || 0) + result.reactionsSent,
            });

            // Update project boosted count
            await db.updateProject(project.id, {
              totalBoosted: (project.totalBoosted || 0) + 1,
            });
          }
        }
      }
    } catch (err) {
      console.error('Channel post processing error:', err);
    }
  });

  // Help command
  bot.command('help', async (ctx) => {
    const { texts } = require('./src/utils/keyboard');
    const { keyboards } = require('./src/utils/keyboard');
    await ctx.replyWithHTML(texts.help, keyboards.backButton('back_main'));
  });

  // Catch errors
  bot.catch((err, ctx) => {
    console.error(`Error for ${ctx.updateType}:`, err);
  });

  // Start bot
  bot.launch();
  console.log('✅ Bot is running!');

  // Graceful stop
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

// Handle startup errors
try {
  startBot();
} catch (err) {
  console.error('Failed to start bot:', err);
  process.exit(1);
}
