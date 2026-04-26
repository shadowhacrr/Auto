const { keyboards, texts } = require('../utils/keyboard');
const { getUserInfo, isVerified } = require('../utils/helpers');
const db = require('../utils/database');

function registerRechargeHandler(bot) {
  // Recharge menu
  bot.action('recharge', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    if (!verified) {
      await ctx.replyWithHTML('❌ Please verify first!', keyboards.verifyMenu());
      return;
    }

    const user = await db.getUser(userInfo.id);

    let text = texts.rechargeInfo();
    text += `\n━━━━━━━━━━━━━━━\n💳 <b>Your Current Status</b>\n👁 Views Limit: ${user.dailyViewsLimit || 200}\n❤ Reactions Limit: ${user.dailyReactionsLimit || 200}\n💰 Credits: ${user.credits || 0}`;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        reply_markup: keyboards.rechargeMenu().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(text, keyboards.rechargeMenu());
    }
  });

  // Show limit info
  bot.command('mylimit', async (ctx) => {
    const userInfo = getUserInfo(ctx);
    const user = await db.getUser(userInfo.id);

    if (!user) {
      await ctx.replyWithHTML('❌ Please /start the bot first.');
      return;
    }

    await ctx.replyWithHTML(texts.limitInfo(user), keyboards.rechargeMenu());
  });
}

module.exports = registerRechargeHandler;
