# ⚡ Telegram Boost Pro Bot

**Premium Auto Reactions & Views Booster Bot for Telegram**

A complete Node.js Telegram bot that automatically sends reactions to your channel/group posts, manages user limits, verification system, credits/recharge, and admin panel — all with a beautiful premium UI.

---

## ✨ Features

- 🔐 **4-Channel Verification System** (Telegram Channel, Telegram Group, YouTube, WhatsApp)
- ❤ **Auto Reactions** to channel/group posts (via Telegram Bot API `setMessageReaction`)
- 👁 **Views Promotion System** with daily limits
- 📁 **Add Multiple Projects** (Channels & Groups)
- 💰 **Recharge System** — Users contact admin to buy more limits
- 📊 **Statistics Dashboard** for users & admin
- 🔴 **Admin Panel** with broadcast, user management, limit controls
- ➕ **`/addlimit`** command for owner to increase user limits instantly
- 📈 **Auto-detect new posts** and boost them automatically
- 💎 **Premium UI** with inline keyboards and styled messages
- 📦 **100% JSON-based** — No database needed!

---

## 🚀 Quick Start (Local)

### Step 1: Download & Install

```bash
git clone <repo-url> telegram-boost-bot
cd telegram-boost-bot
npm install
```

### Step 2: Get Your Bot Token

1. Open Telegram and search **@BotFather**
2. Send `/newbot` and follow instructions
3. Copy the **HTTP API Token**
4. Get your Telegram numeric ID from **@userinfobot**

### Step 3: Configure

Copy `.env.example` to `.env` and fill in your details:

```bash
cp .env.example .env
```

Edit `.env`:

```env
BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
OWNER_ID=123456789

VERIFY_CHANNEL=mychannel
VERIFY_GROUP=mygroup
VERIFY_YOUTUBE=https://youtube.com/@mychannel
VERIFY_WHATSAPP=https://whatsapp.com/channel/mychannel

ADMIN_WHATSAPP=+923001234567
ADMIN_TELEGRAM=@myusername
```

### Step 4: Run

```bash
npm start
```

---

## ☁️ Deploy on Railway (Recommended)

Railway is the easiest way to host your bot 24/7 for **free**.

### Step 1: Create Railway Account

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub or email
3. Click **"New Project"**

### Step 2: Deploy from GitHub

1. Push your bot code to a **GitHub repository**
2. In Railway, click **"Deploy from GitHub repo"**
3. Select your repository
4. Railway will auto-detect Node.js

### Step 3: Add Environment Variables

Go to your project → **Variables** tab → Add all variables from `.env`:

| Variable | Example Value |
|----------|---------------|
| `BOT_TOKEN` | `123456789:ABC...` |
| `OWNER_ID` | `123456789` |
| `VERIFY_CHANNEL` | `mychannel` |
| `VERIFY_GROUP` | `mygroup` |
| `VERIFY_YOUTUBE` | `https://youtube.com/@mychannel` |
| `VERIFY_WHATSAPP` | `https://whatsapp.com/channel/mychannel` |
| `ADMIN_WHATSAPP` | `+923001234567` |
| `ADMIN_TELEGRAM` | `@myusername` |

### Step 4: Start the Service

1. Click **"Deploy"**
2. Your bot will be live 24/7!
3. Check **Logs** tab for "✅ Bot is running!"

---

## 🛠 Alternative: Deploy on VPS / Server

If you have a Linux server:

```bash
# 1. Upload code to server
scp -r telegram-boost-bot root@your-server-ip:/root/

# 2. SSH into server
ssh root@your-server-ip

# 3. Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Install dependencies
cd /root/telegram-boost-bot
npm install

# 5. Create .env file and fill it
nano .env

# 6. Install PM2 for process management
npm install -g pm2

# 7. Start bot with PM2
pm2 start index.js --name "boost-bot"

# 8. Save PM2 config
pm2 save
pm2 startup

# 9. Check logs
pm2 logs boost-bot
```

---

## 📋 Bot Commands

| Command | Who | Description |
|---------|-----|-------------|
| `/start` | Everyone | Start the bot and show menu |
| `/help` | Everyone | Show help information |
| `/mylimit` | Everyone | Check your daily limits |
| `/addlimit ID AMOUNT` | Owner Only | Increase user's daily limit |
| `/broadcast MSG` | Owner Only | Send message to all users |

---

## 🔄 How It Works

### For Users:

1. **Start** → Click `/start` or send it
2. **Verify** → Join all 4 required channels/groups
3. **Add Project** → Send your channel/group link
4. **Select Emoji** → Choose reaction emojis (up to 5)
5. **Select Amount** → Choose views & reactions count
6. **Done** → Bot saves project and auto-boosts new posts!

### For Owner:

1. Set your `OWNER_ID` in config
2. Use `/addlimit USER_ID AMOUNT` to give users more limits
3. Use **Admin Panel** inline button for dashboard
4. Users contact you via WhatsApp/Telegram to recharge

---

## ⚠️ Important Notes

### Bot Must Be Admin!
For reactions to work, you **MUST** add the bot as an **Administrator** in your target channel/group with these permissions:
- ✅ Post Messages
- ✅ Edit Messages
- ✅ Delete Messages
- ✅ Invite Members

### Views vs Reactions
- **Reactions** → Bot can directly send via Telegram API (if admin)
- **Views** → Telegram does NOT allow artificial view inflation. The bot uses an organic promotion/exchange system.

### JSON Database
All data is stored in `/database/*.json` files. On Railway/VPS, these files persist on disk. If you need backup, simply copy the `database/` folder.

---

## 🎨 Premium UI Preview

The bot uses:
- Beautiful inline keyboards with emoji icons
- HTML-styled messages with bold, italic
- Color-themed welcome screens
- Professional stats cards
- Smooth step-by-step project creation wizard

---

## 🔧 Customization

Edit `config.js` to customize:

```javascript
VERIFY: {
  TELEGRAM_CHANNEL: 'your_channel',
  TELEGRAM_GROUP: 'your_group',
  YOUTUBE_CHANNEL: 'https://youtube.com/@yourchannel',
  WHATSAPP_CHANNEL: 'https://whatsapp.com/channel/yourchannel',
},

ADMIN_CONTACT: {
  WHATSAPP_NUMBER: '+92XXXXXXXXXX',
  TELEGRAM_USERNAME: '@yourusername',
},

DEFAULTS: {
  DAILY_VIEWS_LIMIT: 200,
  DAILY_REACTIONS_LIMIT: 200,
  MAX_PROJECTS_PER_USER: 5,
},

EMOJI_OPTIONS: ['👍', '❤', '🔥', '🥰', '👏', ...],
VIEW_OPTIONS: [50, 100, 200, 500, 1000, 2000, 5000],
REACTION_OPTIONS: [10, 25, 50, 100, 200, 500],
```

---

## 🐛 Troubleshooting

### Bot not responding?
- Check `BOT_TOKEN` is correct
- Check logs: `pm2 logs boost-bot` or Railway Logs tab
- Make sure you're sending commands to the right bot

### Reactions not sending?
- Bot MUST be admin in the target channel/group
- Channel must be public OR bot must be added via invite link
- Check that emoji is supported by Telegram

### Verification failing?
- Make sure verification channels are public (not private)
- Bot must be admin in verification channel/group to check membership
- User's privacy settings must allow being checked

### Daily limits not resetting?
- Limits reset based on UTC midnight
- Check server timezone if running locally

---

## 📁 Project Structure

```
telegram-boost-bot/
├── index.js              # Main entry point
├── config.js             # Bot configuration
├── package.json          # Dependencies
├── .env.example          # Environment template
├── database/             # JSON storage (auto-created)
│   ├── users.json
│   ├── projects.json
│   ├── stats.json
│   └── ...
└── src/
    ├── handlers/         # All command handlers
    │   ├── start.js
    │   ├── verify.js
    │   ├── project.js
    │   ├── admin.js
    │   ├── stats.js
    │   └── recharge.js
    ├── services/         # Boost engines
    │   └── reactionSender.js
    └── utils/            # Helpers
        ├── database.js
        ├── keyboard.js
        └── helpers.js
```

---

## 💡 Tips for Owner

1. **Set up payment methods** before going live (JazzCash, Easypaisa, UPI, PayPal)
2. **Create a support group** for users to ask questions
3. **Start with free limits** to attract users, then offer recharges
4. **Monitor bot stats** daily via Admin Panel
5. **Backup database folder** regularly

---

## 📞 Support

For help or custom modifications, contact the developer.

**Made with ❤ in Node.js + Telegraf**
