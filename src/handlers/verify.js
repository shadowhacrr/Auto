const { keyboards, texts } = require('../utils/keyboard');
const { getUserInfo, verifyMembership, isVerified } = require('../utils/helpers');
const db = require('../utils/database');

function registerVerifyHandler(bot) {
  // Start verification
  bot.action('verify_start', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    if (verified) {
      await ctx.replyWithHTML(texts.alreadyVerified, keyboards.mainMenu(true));
      return;
    }

    try {
      await ctx.editMessageText(texts.verifyRequired, {
        parse_mode: 'HTML',
        reply_markup: keyboards.verifyMenu().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.verifyRequired, keyboards.verifyMenu());
    }
  });

  // Check verification
  bot.action('check_verify', async (ctx) => {
    await ctx.answerCbQuery('Checking your membership...');
    const userInfo = getUserInfo(ctx);

    // Check membership
    const results = await verifyMembership(bot, userInfo.id);

    if (results.telegramChannel && results.telegramGroup) {
      // Mark user as verified
      let user = await db.getUser(userInfo.id);
      user.verified = true;
      user.verifiedAt = new Date().toISOString();
      await db.saveUser(user);

      await ctx.editMessageText(texts.verificationSuccess, {
        parse_mode: 'HTML',
        reply_markup: keyboards.mainMenu(true).reply_markup,
      });
    } else {
      let failText = texts.verificationFailed;
      if (!results.telegramChannel) failText += '\n❌ Telegram Channel not joined\n';
      if (!results.telegramGroup) failText += '\n❌ Telegram Group not joined\n';
      failText += '\nPlease join all channels and try again.';

      await ctx.editMessageText(failText, {
        parse_mode: 'HTML',
        reply_markup: keyboards.verifyMenu().reply_markup,
      });
    }
  });

  // My profile
  bot.action('my_profile', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const user = await db.getUser(userInfo.id);
    const stats = await db.getUserStats(userInfo.id);

    if (!user) {
      await ctx.replyWithHTML('User not found. Please /start again.');
      return;
    }

    const text = `
👤 <b>My Profile</b>

🆔 <b>ID:</b> <code>${user.id}</code>
👤 <b>Name:</b> ${user.firstName} ${user.lastName}
📛 <b>Username:</b> @${user.username || 'N/A'}
✅ <b>Verified:</b> ${user.verified ? 'Yes' : 'No'}
⭐ <b>Premium:</b> ${user.isPremium ? 'Yes' : 'No'}
💰 <b>Credits:</b> ${user.credits || 0}

📅 <b>Joined:</b> ${new Date(user.createdAt).toLocaleDateString()}
    `;

    try {
      await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(text, keyboards.backButton('back_main'));
    }
  });

  // Contact admin
  bot.action('contact_admin', async (ctx) => {
    await ctx.answerCbQuery();
    try {
      await ctx.editMessageText('📞 <b>Contact Admin</b>\n\nChoose a method to contact admin:', {
        parse_mode: 'HTML',
        reply_markup: keyboards.contactAdmin().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML('📞 <b>Contact Admin</b>\n\nChoose a method to contact admin:', keyboards.contactAdmin());
    }
  });
}

module.exports = registerVerifyHandler;
