const { keyboards, texts } = require('../utils/keyboard');
const { isOwner, escapeHtml } = require('../utils/helpers');
const db = require('../utils/database');

function registerAdminHandler(bot) {
  // Admin panel
  bot.action('admin_panel', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) {
      await ctx.editMessageText(texts.ownerOnly, {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
      return;
    }

    await ctx.editMessageText('🔴 <b>Admin Panel</b>\n\nWelcome to the owner dashboard.', {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // Admin stats
  bot.action('admin_stats', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    const users = await db.getAllUsers();
    const projects = await db.getAllProjects();
    const stats = await db.getStats().then(s => s.find(x => x.id === 'global') || {});

    await ctx.editMessageText(texts.adminStats(users, projects, stats), {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // All users
  bot.action('admin_users', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    const users = await db.getAllUsers();
    let text = '👥 <b>All Users</b>\n\n';
    text += `Total: ${users.length}\n\n`;

    users.slice(0, 20).forEach((u, i) => {
      text += `${i + 1}. <code>${u.id}</code> - ${escapeHtml(u.firstName)} @${u.username || 'N/A'} ${u.verified ? '✅' : '❌'}\n`;
    });

    if (users.length > 20) text += `\n... and ${users.length - 20} more`;

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // All projects
  bot.action('admin_projects', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    const projects = await db.getAllProjects();
    let text = '📁 <b>All Projects</b>\n\n';
    text += `Total: ${projects.length}\n\n`;

    projects.slice(0, 15).forEach((p, i) => {
      text += `${i + 1}. ${p.type === 'channel' ? '📢' : '👥'} ${p.link} (User: <code>${p.userId}</code>)\n`;
    });

    if (projects.length > 15) text += `\n... and ${projects.length - 15} more`;

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // Add limit - start flow
  bot.action('admin_addlimit', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    await ctx.editMessageText(`➕ <b>Add Limit to User</b>\n\nSend command like this:\n<code>/addlimit USER_ID AMOUNT</code>\n\nExample:\n<code>/addlimit 123456789 500</code>`, {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // Admin settings
  bot.action('admin_settings', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    await ctx.editMessageText('⚙️ <b>Bot Settings</b>\n\nEdit <code>config.js</code> to change:\n• Owner ID\n• Verification channels\n• Admin contact info\n• Default limits\n• Emoji options', {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // Admin broadcast - start
  bot.action('admin_broadcast', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    await ctx.editMessageText('📢 <b>Broadcast Message</b>\n\nSend:\n<code>/broadcast Your message here</code>\n\n<i>This will send to ALL verified users.</i>', {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });

  // /addlimit command
  bot.command('addlimit', async (ctx) => {
    if (!isOwner(ctx.from.id)) {
      await ctx.replyWithHTML(texts.ownerOnly);
      return;
    }

    const args = ctx.message.text.split(' ').slice(1);
    if (args.length < 2) {
      await ctx.replyWithHTML('❌ Usage: <code>/addlimit USER_ID AMOUNT</code>\n\nExample: <code>/addlimit 123456789 500</code>');
      return;
    }

    const targetId = parseInt(args[0]);
    const amount = parseInt(args[1]);

    if (isNaN(targetId) || isNaN(amount)) {
      await ctx.replyWithHTML('❌ Invalid ID or amount. Both must be numbers.');
      return;
    }

    const user = await db.getUser(targetId);
    if (!user) {
      await ctx.replyWithHTML(`❌ User <code>${targetId}</code> not found in database.`);
      return;
    }

    user.dailyViewsLimit = amount;
    user.dailyReactionsLimit = amount;
    await db.saveUser(user);

    await ctx.replyWithHTML(texts.addLimitSuccess(targetId, amount));

    // Notify user
    try {
      await ctx.telegram.sendMessage(targetId, `🎉 <b>Your limit has been increased!</b>\n\nNew daily limit: <b>${amount}</b> views/reactions.\n\nEnjoy boosting! 🚀`, { parse_mode: 'HTML' });
    } catch (e) {
      await ctx.replyWithHTML(`⚠️ Could not notify user (they may have blocked the bot).`);
    }
  });

  // /broadcast command
  bot.command('broadcast', async (ctx) => {
    if (!isOwner(ctx.from.id)) {
      await ctx.replyWithHTML(texts.ownerOnly);
      return;
    }

    const message = ctx.message.text.split(' ').slice(1).join(' ');
    if (!message) {
      await ctx.replyWithHTML('❌ Usage: <code>/broadcast Your message here</code>');
      return;
    }

    const users = await db.getAllUsers();
    let sent = 0;
    let failed = 0;

    await ctx.replyWithHTML(`📢 Broadcasting to ${users.length} users...`);

    for (const user of users) {
      try {
        await ctx.telegram.sendMessage(user.id, `📢 <b>Announcement</b>\n\n${message}`, { parse_mode: 'HTML' });
        sent++;
        await new Promise(r => setTimeout(r, 100)); // Rate limit protection
      } catch {
        failed++;
      }
    }

    await ctx.replyWithHTML(`✅ Broadcast complete!\n\nSent: ${sent}\nFailed: ${failed}`);
  });

  // Admin back to panel
  bot.action('admin_back', async (ctx) => {
    await ctx.answerCbQuery();
    if (!isOwner(ctx.from.id)) return;

    await ctx.editMessageText('🔴 <b>Admin Panel</b>', {
      parse_mode: 'HTML',
      reply_markup: keyboards.adminMenu().reply_markup,
    });
  });
}

module.exports = registerAdminHandler;
