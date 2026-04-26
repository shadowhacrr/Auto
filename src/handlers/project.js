const { Markup } = require('telegraf');
const { keyboards, texts } = require('../utils/keyboard');
const { getUserInfo, isVerified, checkLimit, useLimit, parseTelegramLink, escapeHtml } = require('../utils/helpers');
const db = require('../utils/database');

// Store temporary project data during creation
const tempProjects = new Map();

function registerProjectHandler(bot) {
  // Add project start
  bot.action('add_project', async (ctx) => {
    await ctx.answerCbQuery();
    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    if (!verified) {
      await ctx.replyWithHTML('❌ Please verify first!', keyboards.verifyMenu());
      return;
    }

    // Check max projects
    const projects = await db.getUserProjects(userInfo.id);
    const user = await db.getUser(userInfo.id);
    if (projects.length >= (user.maxProjects || 5)) {
      await ctx.replyWithHTML(`⚠️ Max projects limit reached (${user.maxProjects || 5}). Contact admin to increase.`, keyboards.backButton('back_main'));
      return;
    }

    try {
      await ctx.editMessageText(texts.addProjectIntro, {
        parse_mode: 'HTML',
        reply_markup: keyboards.projectType().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.addProjectIntro, keyboards.projectType());
    }
  });

  // Select project type - Channel
  bot.action('project_channel', async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    tempProjects.set(userId, { type: 'channel', step: 'awaiting_link' });

    try {
      await ctx.editMessageText(texts.sendLink('Channel'), {
        parse_mode: 'HTML',
        reply_markup: keyboards.cancelAction().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.sendLink('Channel'), keyboards.cancelAction());
    }
  });

  // Select project type - Group
  bot.action('project_group', async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    tempProjects.set(userId, { type: 'group', step: 'awaiting_link' });

    try {
      await ctx.editMessageText(texts.sendLink('Group'), {
        parse_mode: 'HTML',
        reply_markup: keyboards.cancelAction().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.sendLink('Group'), keyboards.cancelAction());
    }
  });

  // Handle text input for project link
  bot.on('text', async (ctx, next) => {
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);

    if (!temp) return next();

    if (temp.step === 'awaiting_link') {
      const text = ctx.message.text.trim();
      const parsed = parseTelegramLink(text);

      if (!parsed) {
        await ctx.replyWithHTML('❌ Invalid link. Please send a valid Telegram channel/group link.\n\nExamples:\n• https://t.me/yourchannel\n• @yourchannel', keyboards.cancelAction());
        return;
      }

      temp.link = text;
      temp.parsedLink = parsed;
      temp.step = 'awaiting_emoji';

      await ctx.replyWithHTML(texts.selectEmoji, keyboards.emojiSelect());
    }
    else if (temp.step === 'awaiting_admin_confirm') {
      // This step handled via button, not text
      return next();
    }
    else {
      return next();
    }
  });

  // Handle emoji selection
  bot.action(/select_emoji_(.+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp || temp.step !== 'awaiting_emoji') return;

    const emoji = ctx.match[1];
    if (!temp.emojis) temp.emojis = [];

    const index = temp.emojis.indexOf(emoji);
    if (index >= 0) {
      temp.emojis.splice(index, 1);
    } else {
      if (temp.emojis.length < 5) {
        temp.emojis.push(emoji);
      } else {
        await ctx.answerCbQuery('Max 5 emojis allowed!');
        return;
      }
    }

    // Update keyboard with selection
    try {
      await ctx.editMessageText(texts.selectEmoji, {
        parse_mode: 'HTML',
        reply_markup: keyboards.emojiSelect(temp.emojis).reply_markup,
      });
    } catch (e) {
      // Ignore edit errors
    }
  });

  // Emoji done
  bot.action('emoji_done', async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp || temp.step !== 'awaiting_emoji') return;

    if (!temp.emojis || temp.emojis.length === 0) {
      await ctx.answerCbQuery('Please select at least one emoji!');
      return;
    }

    temp.step = 'awaiting_views';
    const user = await db.getUser(userId);
    const limit = (user.dailyViewsLimit || 200) - (user.todayViewsUsed || 0);

    try {
      await ctx.editMessageText(texts.selectViews(limit), {
        parse_mode: 'HTML',
        reply_markup: keyboards.viewsAmount().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.selectViews(limit), keyboards.viewsAmount());
    }
  });

  // Select views amount
  bot.action(/select_views_(\d+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp || temp.step !== 'awaiting_views') return;

    const amount = parseInt(ctx.match[1]);
    const user = await db.getUser(userId);
    const limitCheck = await checkLimit(userId, 'views', amount);

    if (!limitCheck.allowed) {
      await ctx.answerCbQuery('Limit reached!');
      await ctx.replyWithHTML(texts.limitReached('Views'), keyboards.rechargeMenu());
      return;
    }

    temp.views = amount;
    temp.step = 'awaiting_reactions';
    const reactionLimit = (user.dailyReactionsLimit || 200) - (user.todayReactionsUsed || 0);

    try {
      await ctx.editMessageText(texts.selectReactions(reactionLimit), {
        parse_mode: 'HTML',
        reply_markup: keyboards.reactionsAmount().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.selectReactions(reactionLimit), keyboards.reactionsAmount());
    }
  });

  // Select reactions amount
  bot.action(/select_reactions_(\d+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp || temp.step !== 'awaiting_reactions') return;

    const amount = parseInt(ctx.match[1]);
    const limitCheck = await checkLimit(userId, 'reactions', amount);

    if (!limitCheck.allowed) {
      await ctx.answerCbQuery('Limit reached!');
      await ctx.replyWithHTML(texts.limitReached('Reactions'), keyboards.rechargeMenu());
      return;
    }

    temp.reactions = amount;
    temp.step = 'confirm_project';

    try {
      await ctx.editMessageText(texts.projectSummary(temp), {
        parse_mode: 'HTML',
        reply_markup: keyboards.confirmProject().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.projectSummary(temp), keyboards.confirmProject());
    }
  });

  // Views confirm
  bot.action('views_confirm', async (ctx) => {
    await ctx.answerCbQuery('Select views amount from above');
  });

  // Reactions confirm
  bot.action('reactions_confirm', async (ctx) => {
    await ctx.answerCbQuery('Select reactions amount from above');
  });

  // Custom confirm keyboard
  const confirmProjectKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [
          { text: '✅ Done - Save & Start', callback_data: 'save_project' },
        ],
        [
          { text: '🔙 Back', callback_data: 'back_project' },
        ],
      ],
    },
  };

  keyboards.confirmProject = () => confirmProjectKeyboard;

  // Save project
  bot.action('save_project', async (ctx) => {
    await ctx.answerCbQuery('Saving project...');
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp || temp.step !== 'confirm_project') return;

    // Check admin status
    try {
      let chatId;
      if (temp.parsedLink.type === 'public') {
        chatId = `@${temp.parsedLink.username}`;
      } else {
        chatId = temp.link;
      }

      const me = await ctx.telegram.getChatMember(chatId, ctx.botInfo.id);
      if (!['administrator', 'creator'].includes(me.status)) {
        await ctx.editMessageText(
          `❌ <b>Bot is NOT an Admin!</b>\n\nPlease add me as an <b>Administrator</b> in your ${temp.type} first.\n\nRequired permissions:\n• Post Messages\n• Edit Messages\n• Delete Messages\n• Invite Members\n\nAfter adding me, click Retry below.`,
          {
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: [
                [{ text: '🔄 Retry', callback_data: 'retry_admin_check' }],
                [{ text: '🔙 Cancel', callback_data: 'cancel_action' }],
              ],
            },
          }
        );
        temp.step = 'awaiting_admin_confirm';
        return;
      }
    } catch (err) {
      await ctx.editMessageText(
        `❌ <b>Cannot verify admin status!</b>\n\nMake sure:\n1. The link/username is correct\n2. Bot is added as admin\n3. For private groups, add bot first\n\nError: ${escapeHtml(err.message)}`,
        {
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '🔄 Retry', callback_data: 'retry_admin_check' }],
              [{ text: '🔙 Cancel', callback_data: 'cancel_action' }],
            ],
          },
        }
      );
      temp.step = 'awaiting_admin_confirm';
      return;
    }

    // Deduct limits
    await useLimit(userId, 'views', temp.views || 0);
    await useLimit(userId, 'reactions', temp.reactions || 0);

    // Save to database
    const project = await db.addProject({
      userId,
      type: temp.type,
      link: temp.link,
      parsedLink: temp.parsedLink,
      emojis: temp.emojis,
      views: temp.views || 0,
      reactions: temp.reactions || 0,
      active: true,
      totalBoosted: 0,
    });

    // Update user stats
    const stats = await db.getUserStats(userId);
    await db.saveUserStats(userId, {
      totalProjects: (stats?.totalProjects || 0) + 1,
    });

    // Update global stats
    const gStats = await db.getStats();
    await db.updateStats({
      totalProjects: (gStats.totalProjects || 0) + 1,
    });

    // Clean temp
    tempProjects.delete(userId);

    await ctx.editMessageText(texts.projectSaved(project), {
      parse_mode: 'HTML',
      reply_markup: keyboards.mainMenu(true).reply_markup,
    });
  });

  // Retry admin check
  bot.action('retry_admin_check', async (ctx) => {
    await ctx.answerCbQuery('Retrying...');
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);
    if (!temp) return;

    temp.step = 'confirm_project';
    try {
      await ctx.editMessageText(texts.projectSummary(temp), {
        parse_mode: 'HTML',
        reply_markup: keyboards.confirmProject().reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.projectSummary(temp), keyboards.confirmProject());
    }
  });

  // Back in project flow
  bot.action('back_project', async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const temp = tempProjects.get(userId);

    if (!temp) {
      await ctx.editMessageText(texts.addProjectIntro, {
        parse_mode: 'HTML',
        reply_markup: keyboards.projectType().reply_markup,
      });
      return;
    }

    // Navigate back based on current step
    if (temp.step === 'awaiting_emoji') {
      temp.step = 'awaiting_link';
      await ctx.editMessageText(texts.sendLink(temp.type === 'channel' ? 'Channel' : 'Group'), {
        parse_mode: 'HTML',
        reply_markup: keyboards.cancelAction().reply_markup,
      });
    } else if (temp.step === 'awaiting_views') {
      temp.step = 'awaiting_emoji';
      await ctx.editMessageText(texts.selectEmoji, {
        parse_mode: 'HTML',
        reply_markup: keyboards.emojiSelect(temp.emojis).reply_markup,
      });
    } else if (temp.step === 'awaiting_reactions') {
      temp.step = 'awaiting_views';
      const user = await db.getUser(userId);
      const limit = (user.dailyViewsLimit || 200) - (user.todayViewsUsed || 0);
      await ctx.editMessageText(texts.selectViews(limit), {
        parse_mode: 'HTML',
        reply_markup: keyboards.viewsAmount().reply_markup,
      });
    } else if (temp.step === 'confirm_project' || temp.step === 'awaiting_admin_confirm') {
      temp.step = 'awaiting_reactions';
      const user = await db.getUser(userId);
      const limit = (user.dailyReactionsLimit || 200) - (user.todayReactionsUsed || 0);
      await ctx.editMessageText(texts.selectReactions(limit), {
        parse_mode: 'HTML',
        reply_markup: keyboards.reactionsAmount().reply_markup,
      });
    }
  });

  // Cancel action
  bot.action('cancel_action', async (ctx) => {
    await ctx.answerCbQuery('Cancelled');
    const userId = ctx.from.id;
    tempProjects.delete(userId);

    const userInfo = getUserInfo(ctx);
    const verified = await isVerified(userInfo.id);

    try {
      await ctx.editMessageText(texts.welcome(userInfo.firstName), {
        parse_mode: 'HTML',
        reply_markup: keyboards.mainMenu(verified).reply_markup,
      });
    } catch {
      await ctx.replyWithHTML(texts.welcome(userInfo.firstName), keyboards.mainMenu(verified));
    }
  });

  // My projects
  bot.action('my_projects', async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const projects = await db.getUserProjects(userId);

    if (projects.length === 0) {
      await ctx.editMessageText(texts.noProjects, {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
      return;
    }

    // Show first project with navigation
    await showProject(ctx, projects, 0);
  });

  // Project navigation
  bot.action(/project_page_(\d+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const userId = ctx.from.id;
    const page = parseInt(ctx.match[1]);
    const projects = await db.getUserProjects(userId);
    await showProject(ctx, projects, page);
  });

  // Delete project
  bot.action(/delete_project_(.+)/, async (ctx) => {
    await ctx.answerCbQuery();
    const projectId = ctx.match[1];
    await ctx.editMessageText('⚠️ <b>Are you sure you want to delete this project?</b>', {
      parse_mode: 'HTML',
      reply_markup: keyboards.confirmDelete(projectId).reply_markup,
    });
  });

  // Confirm delete
  bot.action(/confirm_delete_(.+)/, async (ctx) => {
    await ctx.answerCbQuery('Deleting...');
    const projectId = ctx.match[1];
    await db.deleteProject(projectId);

    const userId = ctx.from.id;
    const projects = await db.getUserProjects(userId);

    if (projects.length === 0) {
      await ctx.editMessageText(texts.noProjects, {
        parse_mode: 'HTML',
        reply_markup: keyboards.backButton('back_main').reply_markup,
      });
    } else {
      await showProject(ctx, projects, 0);
    }
  });

  // Start boost
  bot.action(/start_boost_(.+)/, async (ctx) => {
    await ctx.answerCbQuery('Starting boost...');
    const projectId = ctx.match[1];
    const project = await db.getAllProjects().then(p => p.find(x => x.id === projectId));

    if (!project) {
      await ctx.replyWithHTML('❌ Project not found.');
      return;
    }

    const userId = ctx.from.id;
    const limitCheck = await checkLimit(userId, 'reactions', project.reactions || 0);

    if (!limitCheck.allowed) {
      await ctx.replyWithHTML(texts.limitReached('Reactions'), keyboards.rechargeMenu());
      return;
    }

    await ctx.replyWithHTML(`🚀 <b>Manual Boost Started!</b>\n\nTarget: ${project.link}\nReactions: ${project.emojis?.join(' ')}\nAmount: ${project.reactions || 0}\n\n<i>Processing...</i>`);

    // Trigger boost via reaction service
    const { boostChannelPosts } = require('../services/reactionSender');
    const result = await boostChannelPosts(ctx.telegram, project);

    await ctx.replyWithHTML(`✅ <b>Boost Complete!</b>\n\n❤ Reactions Sent: ${result.reactionsSent}\n⚠️ Errors: ${result.errors.length > 0 ? result.errors[0] : 'None'}`, keyboards.backButton('my_projects'));
  });
}

// Helper to show single project with pagination
async function showProject(ctx, projects, page) {
  const project = projects[page];
  const text = `
📁 <b>Project ${page + 1} of ${projects.length}</b>

${project.type === 'channel' ? '📢' : '👥'} <b>Link:</b> ${project.link}
❤ <b>Emojis:</b> ${project.emojis?.join(' ') || 'None'}
👁 <b>Views:</b> ${project.views || 0}
❤ <b>Reactions:</b> ${project.reactions || 0}
📊 <b>Total Boosted:</b> ${project.totalBoosted || 0}
🟢 <b>Status:</b> ${project.active ? 'Active' : 'Paused'}
  `;

  const navButtons = [];
  if (page > 0) navButtons.push(Markup.button.callback('⬅️ Prev', `project_page_${page - 1}`));
  if (page < projects.length - 1) navButtons.push(Markup.button.callback('Next ➡️', `project_page_${page + 1}`));

  const keyboard = {
    reply_markup: {
      inline_keyboard: [
        ...[navButtons],
        [
          { text: '▶️ Boost Now', callback_data: `start_boost_${project.id}` },
          { text: '🗑 Delete', callback_data: `delete_project_${project.id}` },
        ],
        [{ text: '🔙 Back', callback_data: 'back_main' }],
      ],
    },
  };

  try {
    await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: keyboard.reply_markup });
  } catch {
    await ctx.replyWithHTML(text, keyboard);
  }
}

module.exports = registerProjectHandler;
