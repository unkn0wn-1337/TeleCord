
# TeleCord

TeleCord is a lightweight Node.js bridge that automatically forwards media (images and videos) from Telegram to a Discord channel. Perfect for archiving, community sharing, or cross-platform monitoring.


## Features

- Automatic Forwarding: Relays photos and videos in real-time.
- Media Support: Handles both compressed media and files (documents).
- Smart Randomizing: Filenames are automatically randomized during upload to prevent conflicts.
- Clean Design: Sleek Discord embeds with sender info and file details.
- Error Handling: Gracefully handles Telegram limits (e.g., 20MB bot limit) and notifies the Discord channel.
- Anonymization: Protects original filenames using timestamps and random strings.
## Prerequisites

Before you start, you will need:
- Node.js (Version 16.x or higher recommended)
- A Telegram Bot Token (from @BotFather)
- A Discord Bot Token (from the Discord Developer Portal)
- The Guild ID (Server ID) and Channel ID of your target Discord channel.
## Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/TeleCord.git
cd TeleCord
```

Install dependencies:
```bash
npm install
```

Configuration:
- Create a file named .env in the root directory and fill it with your data:
```env
DISCORD_TOKEN=your_discord_token
DISCORD_GUILD_ID=your_guild_id
DISCORD_CHANNEL_ID=your_channel_id
TELEGRAM_TOKEN=your_telegram_bot_token
```
## Usage

Start the bot using:
```bash
node index.js
```


## Technical Limits

- Telegram Bot API: Due to Telegram's restrictions, bots can only download files up to 20 MB. If a file exceeds this limit, the bot will detect it and send an error message to Discord.

- Discord Upload: The bot adheres to Discord's standard upload limits (25 MB for non-boosted servers).


## License
This project was created by unkn0wn1337. Feel free to customize it for your own needs.
