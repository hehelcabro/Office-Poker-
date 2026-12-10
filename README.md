# Kingpost Casino
Four-color poker for 2–9 total players. Create a room with your name and stakes, then copy the invite to your group chat. Up to nine people including the host can join before play begins. The host can add or remove CPUs in the lobby, or play alone with CPUs. When all nine seats are occupied, a new human takes a CPU seat if one is available. Deal first hand locks in the current lineup. At least two seats must be occupied. A player gets 60 seconds per betting decision, then checks if free or folds. The five-second show/muck window is separate.

## Deploy free on Render
1. Extract the ZIP. Upload the **extracted files** to the root of a new GitHub repository. Commit them with render.yaml next to package.json.
2. In Render choose **New → Blueprint**, connect that repository, review the single **Free** web service, and deploy.
3. Open the HTTPS address Render assigns. Create a room and send coworkers the room invite. Work computers only need a browser.
4. Manual alternative: create a Node Web Service on the Free instance, use the build and start commands from render.yaml, and leave Root Directory blank.

## Local hosting
With Node.js 22 installed, run npm start in the extracted folder. There are no third-party package dependencies. Use the printed LAN address to invite others on a permitted network.

## House rules
Blinds and antes stay fixed for the tournament. Optional Omaha uses exactly two hole cards and three board cards. Double-board mode splits each pot between boards. Random bomb pots use two big blinds per dealt seat. The optional Hold’em seven-deuce bounty is 200 chips per dealt opponent, limited to available chips. Changes under Table rules apply on the next deal.

The server keeps rooms and chip stacks in memory. Restarting or redeploying resets them. Free Render services may sleep after inactivity. Only invite intended players; a room link can grant a seat before the game starts. A player returning in the same tab can reclaim their seat while the room exists.

The server uses Node crypto.randomInt for every Fisher–Yates card swap. Board results are never conditioned on prior hands. Your best-five hints and highlights are computed for your own seat, using only exposed community cards. For equally strong hands, Hold’em hints prefer the fewest hole cards.

The host can pause, resume or end a game. Ending an unfinished hand refunds all contributions, including blinds and antes. A completed hand keeps its final payout. Everyone sees the final standings.

This hand opens the live action log. Tournament history opens the archive, newest first. The archive is room memory and resets for a new tournament, room expiry, or server restart.

Room chat retains the latest 100 messages in memory. CPU practice deals independent hands using the chosen starting stack. Coach suggestions estimate showdown equity against sampled legal opponent hands, and are available only in private practice rooms.

Practice coaching compares legal actions using the public decision state. After your move, a review explains the specific action and raise size chosen using the pre-action snapshot. Reopen it with Review my last move.

CPU skill is selected when adding a seat in the lobby or when starting practice. Mixed cycles through Regular, Expert and Beginner. Each CPU estimates pot share from private hole cards and public boards. Expert uses more samples, public betting frequencies, and pot odds.
