const { keyboards, texts } = require('../utils/keyboard');
const { getUserInfo, isVerified, formatNumber } = require('../utils/helpers');
const db = require('../utils/database');

function registerStatsHandler(bot) {
  // My stats
  bot.action('my_stats', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    if (!verified) {
      await ctx.replyWithHTML('❌ Please verify first to view stats!', keyboards.verifyMenu());
      return;
    }

    const user = await db.getUser(userInfo.id);
    const stats = await db.getUserStats(userInfo.id) || {};
    const projects = await db.getUserProjects(userInfo.id);

    // Ensure stats have projects count
    stats.totalProjects = projects.length;

    try {
      await ctx.editMessageText(texts.myStats(user, stats), {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.myStats(user, stats), keyboards.backButton('back_main'));
    }
  });

  // Boost store
  bot.action('boost_store', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    if (!verified) {
      await ctx.replyWithHTML('❌ Please verify first!', keyboards.verifyMenu());
      return;
    }

    try {
      await ctx.editMessageText('🌟 <b>Boost Store</b>\n\nUpgrade your boosting power!', {
        parse_mode: 'HTML',
        reply_markup: keyboards.boostStore().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML('🌟 <b>Boost Store</b>\n\nUpgrade your boosting power!', keyboards.boostStore());
    }
  });

  // Buy views
  bot.action('buy_views', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText('💰 <b>Buy Views Package</b>\n\nContact admin to purchase views packages.\n\n📱 WhatsApp: +92XXXXXXXXXX\n💬 Telegram: @admin', {
        parse_mode: 'HTML',
        reply_markup: keyboards.rechargeMenu().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML('💰 Contact admin to purchase packages.', keyboards.rechargeMenu());
    }
  });

  // Buy reactions
  bot.action('buy_reactions', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText('💰 <b>Buy Reactions Package</b>\n\nContact admin to purchase reactions packages.\n\n📱 WhatsApp: +92XXXXXXXXXX\n💬 Telegram: @admin', {
        parse_mode: 'HTML',
        reply_markup: keyboards.rechargeMenu().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML('💰 Contact admin to purchase packages.', keyboards.rechargeMenu());
    }
  });
}

module.exports = registerStatsHandler;
