# BattleForge

A React arena for my C# object-oriented programming assignment. Choose two fighters, watch a duel, then select a turn to trace the action back to the method that executed it.

![BattleForge arena](arena.png)

## Run locally

Use .NET 10 SDK, Node 22.12+ and npm. From the repository root run

    cd Web
    npm ci
    npx vite build
    cd ..
    dotnet run --project Arena --no-launch-profile --urls http://127.0.0.1:5178

Open http://127.0.0.1:5178 and run `node check.mjs` in another terminal to check invalid inputs, turn order, health boundaries and draws. Rebuild the frontend after editing C# to refresh its embedded source excerpts. The console version runs with `dotnet run --project CharactersBattleProject`.

## What I built

The original assignment is tagged `original-assignment`. I wrote the Character hierarchy, combat formulas, access modifiers, virtual methods, overrides, random turn selection and console application. Compare the versions with `git diff original-assignment HEAD -- Data Services CharactersBattleProject`.

## What AI helped add

The web extension adds an ASP.NET Core API, React interface, generated original portraits, tests and documentation. The engine now reports each action through an optional callback and stops after 100 turns. Permanent defense gains can otherwise make a match impossible to finish. A draw at the limit can also end a match that might eventually resolve.

The API runs a complete duel per request. React plays back the snapshots locally. Pause and replay control presentation only. New battle requests fresh rolls. The web roster uses original fantasy names for the dragon and mage.

## Interview walkthrough

1. Open Behind the Code and compare Character.Attack with Dragon.Attack. Explain virtual dispatch and why the engine still checks types for unique abilities.
2. Choose Warrior and inspect Charge. Trace target.TakeDamage into Character. Health has a private setter. Internal access is assembly-wide, so Services cannot directly apply damage.
3. Give both fighters 100 defense and 10 attack. Show why the turn cap matters and discuss the trade-off of keeping the original combat rules intact.

This is a local portfolio demo. Before hosting publicly, configure request limits and reduce the inherited console output for large traffic volumes.
