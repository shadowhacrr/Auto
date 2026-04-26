const { keyboards, texts } = require('../utils/keyboard');
const { getUserInfo, isOwner, isVerified } = require('../utils/helpers');
const db = require('../utils/database');

function registerStartHandler(bot) {
  // /start command
  bot.start(async (ctx) => {
    const userInfo = getUserInfo(ctx);
    let user = await db.getUser(userInfo.id);

    if (!user) {
      user = await db.saveUser({
        ...userInfo,
        verified: false,
        dailyViewsLimit: 200,
        dailyReactionsLimit: 200,
        todayViewsUsed: 0,
        todayReactionsUsed: 0,
        lastReset: new Date().toISOString().split('T')[0],
        maxProjects: 5,
        isPremium: false,
        credits: 0,
      });
      // Update global stats
      const stats = await db.getStats();
      await db.updateStats({
        totalUsers: (stats.totalUsers || 0) + 1,
      });
    }

    const verified = await isVerified(userInfo.id);
    const isAdmin = isOwner(userInfo.id);

    let welcomeText = texts.welcome(userInfo.firstName);
    if (verified) {
      welcomeText = texts.alreadyVerified;
    }

    const keyboard = keyboards.mainMenu(verified);

    // Add admin button for owner
    if (isAdmin) {
      welcomeText += '\n\n🔴 <b>Owner Panel Available</b>\nClick Admin Panel below.';
      keyboard.reply_markup.inline_keyboard.push([
        { text: '🔴 Admin Panel', callback_data: 'admin_panel' }
      ]);
    }

    await ctx.replyWithHTML(welcomeText, keyboard);
  });

  // Back to main menu
  bot.action('back_main', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);
    const isAdmin = isOwner(userInfo.id);

    let text = verified ? texts.alreadyVerified : texts.welcome(userInfo.firstName);
    const keyboard = keyboards.mainMenu(verified);

    if (isAdmin) {
      keyboard.reply_markup.inline_keyboard.push([
        { text: '🔴 Admin Panel', callback_data: 'admin_panel' }
      ]);
    }

    try {
      await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: keyboard.reply_markup });
    } catch {
      await ctx.replyWithHTML(text, keyboard);
    }
  });

  // Help menu
  bot.action('help_menu', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText(texts.help, {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.help, keyboards.backButton('back_main'));
    }
  });
}

module.exports = registerStartHandler;
