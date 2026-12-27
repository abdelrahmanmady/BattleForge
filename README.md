![BattleForge — Watch a duel. Trace the C# behind each turn.](docs/banner.png)

# BattleForge

**[Launch the live demo](https://battleforge-azure.vercel.app/)**

I built a console battle game to learn object-oriented programming in C#. BattleForge lets you watch those same character classes fight in a browser, pause a turn and trace the method that explains the result.

![Animated duel with C# branch highlighting and console output](docs/duel.gif)

[Full arena screenshot](arena.png) · [Source browser](docs/code.png) · [Battle engine](Services/Engine.cs) · [Run locally](#run-locally)

## Try a duel

1. Click a fighter's name to choose a Warrior, Dragon or Mage and edit their stats.
2. Start a battle. The console prints each action and both remaining health values.
3. Pause and select **Next line** to follow a branch. Click a previous round in the console to revisit its method.
4. Open **Behind the Code** to compare all three classes with their base class.

Try giving the dragon 20 defense against a warrior with 15 attack. A normal attack does nothing. Charge doubles the attack before subtracting defense, so it can still deal 10 damage until the dragon defends again.

## From assignment to web app

I wrote the original [character classes](Data), random [turn loop](Services/Engine.cs) and [console entry point](CharactersBattleProject/Program.cs). The Git tag `original-assignment` preserves that version. Run `git diff original-assignment HEAD -- Data Services` to compare the two.

| Concept | Where to look |
| --- | --- |
| Encapsulation | [Character](Data/Character.cs) owns the private health setter. Its internal TakeDamage method is accessible within Data. |
| Inheritance | [Warrior](Data/Warrior.cs) inherits Attack and adds Charge. |
| Virtual dispatch | [Dragon](Data/Dragon.cs) overrides Attack to double its attack points. |
| Sealed override | [Mage](Data/Mage.cs) cannot gain defense. Subclasses cannot override that decision. |
| Pattern matching | [Engine](Services/Engine.cs) checks each fighter's type to select a class-specific ability. |

I used AI assistance for the web extension, artwork, replay visualization, testing and packaging. The extension routes console messages through a per-battle writer and adds turn snapshots. Permanent defense increases can leave both fighters unable to deal damage, so the web-era engine declares a draw after 100 turns.

## How it works

```mermaid
flowchart LR
  A[React arena] -->|POST /api/battle| B[ASP.NET Core]
  B --> C[Services.Engine]
  C --> D[Data.Character and subclasses]
  D -->|Health and defense| C
  C -->|Turns and console text| B
  B -->|JSON replay| A
```

The [API](Arena/Program.cs) resolves each duel in one request. [React](Web/main.jsx) plays the snapshots back locally. The yellow marker reconstructs the branch from the result using source files embedded at build time. It cannot inspect a running .NET process. Replay repeats the same rolls. New battle generates fresh rolls.

## Run locally

Use the .NET 10 SDK and Node.js 24 with npm. From the repository root run

```sh
cd Web
npm ci
npm run build
cd ..
dotnet run --project Arena --no-launch-profile --urls http://127.0.0.1:5178
```

Open [the arena](http://127.0.0.1:5178). Vite writes to `Arena/wwwroot`, which ASP.NET Core serves alongside the API. Rebuild the frontend after changing React or the displayed C# files. In Visual Studio, choose Arena as the startup project after the first frontend build.

Run `node check.mjs` in another terminal to test the site, turn order, console output, invalid inputs and draws. Run `dotnet run --project CharactersBattleProject` for the console experience.

## Docker and hosting

```sh
docker build -t battleforge .
docker run --rm -p 5178:8080 battleforge
```

The image serves the entire app on one port and accepts a `PORT` environment variable. No database or API keys are required. For a portfolio demo on [Render](https://render.com/docs/docker), connect this repository as a Web Service, choose Docker and the Free instance, and leave the root directory at the repository root. [Free services](https://render.com/docs/free) sleep after inactivity and have usage limits.
