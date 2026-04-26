const { delay } = require('../utils/helpers');

// Send reactions to a specific message
async function sendReactions(bot, chatId, messageId, emojis, count = 1) {
  const results = {
    success: 0,
    failed: 0,
    errors: [],
  };

  if (!emojis || emojis.length === 0) return results;

  // Pick random emoji from selected list for each reaction
  for (let i = 0; i < count; i++) {
    const emoji = emojis[Math.floor(Math.random() * emojis.length)];
    try {
      await bot.telegram.setMessageReaction(chatId, messageId, [{
        type: 'emoji',
        emoji: emoji,
      }]);
      results.success++;
      await delay(500); // Small delay to avoid rate limits
    } catch (err) {
      results.failed++;
      results.errors.push(err.message);
      console.error(`Reaction error for ${chatId}:${messageId}:`, err.message);
      // If we get "bot is not a member" or "not enough rights", stop trying
      if (err.message?.includes('not enough rights') || err.message?.includes('bot is not a member')) {
        break;
      }
    }
  }

  return results;
}

// Boost all posts in a channel/group
async function boostChannelPosts(bot, project, limit = 10) {
  const results = {
    reactionsSent: 0,
    viewsPromoted: 0,
    postsFound: 0,
    errors: [],
  };

  try {
    const link = project.parsedLink;
    let chatId;

    if (link.type === 'public') {
      chatId = `@${link.username}`;
    } else {
      chatId = project.link; // For private, use invite link approach or saved chat ID
    }

    // Get recent messages
    const messages = await bot.telegram.getChatHistory ? 
      await bot.telegram.getChatHistory(chatId, { limit }) :
      null;

    // Since Bot API doesn't have getChatHistory directly in all libraries,
    // we'll use forwardMessage or alternative approaches
    // For this implementation, we'll boost the most recent message
    
    // Send reactions to the latest message if available
    if (project.emojis && project.emojis.length > 0) {
      try {
        // Get chat info to find latest message
        const chat = await bot.telegram.getChat(chatId);
        if (chat.pinned_message) {
          await sendReactions(bot, chatId, chat.pinned_message.message_id, project.emojis, project.reactions || 1);
          results.reactionsSent += project.reactions || 1;
        }
      } catch (err) {
        results.errors.push(err.message);
      }
    }

  } catch (err) {
    results.errors.push(err.message);
  }

  return results;
}

// Process new message reaction boost
async function processNewPost(bot, project, message) {
  const results = {
    reactionsSent: 0,
    errors: [],
  };

  if (project.emojis && project.emojis.length > 0 && project.reactions > 0) {
    const reactionResult = await sendReactions(
      bot,
      message.chat.id,
      message.message_id,
      project.emojis,
      project.reactions
    );
    results.reactionsSent = reactionResult.success;
    results.errors = reactionResult.errors;
  }

  return results;
}

module.exports = {
  sendReactions,
  boostChannelPosts,
  processNewPost,
};
