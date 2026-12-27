import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Swords,
  Shield,
  Sword,
  CodeXml,
  BookOpen,
  ChevronDown,
  Pause,
  Play,
  StepForward,
  RotateCcw,
  ScrollText,
  Flame,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import "./style.css";
const sources = import.meta.glob(["../Data/*.cs", "../Services/Engine.cs"], {
  query: "?raw",
  import: "default",
  eager: true,
});
const heroes = [
  {
    kind: "Warrior",
    name: "Arthur",
    health: 100,
    attack: 15,
    defense: 0,
    skill: "Charge",
    color: "#ffc16f",
  },
  {
    kind: "Dragon",
    name: "Frostfang",
    health: 100,
    attack: 10,
    defense: 0,
    skill: "BreatheFire",
    color: "#81cfff",
  },
  {
    kind: "Mage",
    name: "Lyra",
    health: 100,
    attack: 5,
    defense: 10,
    skill: "CastSpell",
    color: "#dda0ff",
  },
];
const lessons = {
  Character:
    "Encapsulation • Health has a private setter. Only Character writes it. The internal TakeDamage method lets other classes in Data request damage while keeping the Services engine outside that boundary.",
  Warrior:
    "Inheritance • Warrior inherits Attack and adds Charge. Both can ask the target to take damage. Defend uses the protected setter to raise defense by five.",
  Dragon:
    "Polymorphism • Dragon overrides Attack. Even through a Character reference, calling Attack on a dragon doubles its attack points before subtracting defense.",
  Mage: "Sealed override • Mage spends its defense turn without gaining armor. The sealed modifier prevents a subclass of Mage from changing that behavior.",
  Engine:
    "Control flow • The original type checks choose one of three actions at random. The extension records both characters after every action and caps a match at 100 turns.",
};
function Source({ file, method }) {
  const src =
    sources[
      "../" + (file === "Engine" ? "Services" : "Data") + "/" + file + ".cs"
    ];
  const start = method
    ? src.split("\n").findIndex((line) => line.includes("void " + method + "("))
    : -1;
  return (
    <>
      <h3>{file}.cs</h3>
      <p>{lessons[file]}</p>
      <pre>
        {start < 0
          ? src
          : src
              .split("\n")
              .slice(start)
              .join("\n")
              .split("\n        }")[0]
              .replace(/^        /gm, "") + "\n}"}
      </pre>
    </>
  );
}
function App() {
  const [team, setTeam] = useState(heroes.slice(0, 2)),
    [turns, setTurns] = useState([]),
    [n, seek] = useState(0),
    [playing, play] = useState(false),
    [speed, setSpeed] = useState(1),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [page, tab] = useState("Arena"),
    [file, select] = useState("Character"),
    [edit, configure] = useState(null);
  const turn = turns[n - 1],
    done = n > 0 && n === turns.length;
  useEffect(() => {
    if (!playing) return;
    if (done) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(n + 1), 1500 / speed);
    return () => clearTimeout(timer);
  }, [playing, n, speed, done]);
  function reset() {
    play(false);
    seek(0);
    setTurns([]);
    fail("");
  }
  async function battle() {
    reset();
    wait(true);
    try {
      const res = await fetch("/api/battle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ left: team[0], right: team[1] }),
      });
      if (!res.ok) throw Error();
      setTurns(await res.json());
      play(true);
    } catch {
      fail("Could not start the battle. Check the server and retry.");
    } finally {
      wait(false);
    }
  }
  function summary(t, i) {
    const a = t.actor,
      b = 1 - a,
      prev = turns[i - 1];
    const hit = (prev?.health[b] ?? team[b].health) - t.health[b];
    const gain = t.defense[a] - (prev?.defense[a] ?? team[a].defense);
    return (
      team[a].name +
      " · " +
      t.action +
      " · " +
      (gain ? "+" + gain + " DEF" : hit ? "−" + hit + " HP" : "No effect")
    );
  }
  function card(h, i) {
    const hp = turn?.health[i] ?? h.health;
    const damage = (turns[n - 2]?.health[i] ?? h.health) - hp;
    return (
      <article
        style={{
          "--accent": h.color,
          "--pos": heroes.findIndex((x) => x.kind === h.kind) * 50 + "%",
        }}
        className={hp ? "" : "fallen"}
      >
        <div
          className="art"
          key={n}
          data-hit={damage > 0}
          data-move={turn?.actor === i}
        />
        {damage > 0 && <strong key={"hit" + n}>−{damage}</strong>}
        <button
          disabled={busy}
          className="change"
          aria-label={"Configure " + h.name}
          onClick={() => {
            play(false);
            configure(i);
          }}
        >
          <SlidersHorizontal size={17} />
        </button>
        <section>
          <small>{h.kind}</small>
          <button
            className="name"
            disabled={busy}
            onClick={() => {
              play(false);
              configure(i);
            }}
          >
            {h.name}
            <ChevronDown />
          </button>
          <div className="line">
            <Heart size={15} fill="currentColor" /> {hp} / {h.health} HP
          </div>
          <div className="bar">
            <div style={{ width: (100 * hp) / h.health + "%" }} />
          </div>
          <div className="stats">
            <Sword />
            {h.attack} ATK <Shield />
            {turn?.defense[i] ?? h.defense} DEF
          </div>
        </section>
      </article>
    );
  }
  const actor = turn && team[turn.actor];
  const owner =
    turn?.action === "Attack" && actor.kind !== "Dragon"
      ? "Character"
      : actor?.kind;
  return (
    <>
      <header>
        <div>
          <b>
            <Flame fill="currentColor" />
            BattleForge
          </b>
          <nav>
            {["Arena", "Behind the Code"].map((v, i) => (
              <button
                key={v}
                className={page === v ? "active" : ""}
                onClick={() => {
                  play(false);
                  tab(v);
                }}
              >
                {i ? <CodeXml /> : <Swords />}
                {v}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <small className="eyebrow">
          {page === "Arena" ? "Turn-based combat" : "From console to browser"}
        </small>
        <h1>{page === "Arena" ? "Battle Arena" : page}</h1>
        {page === "Arena" ? (
          <>
            <div className="stage">
              {card(team[0], 0)}
              <aside>
                <div className="versus">
                  <i>VS</i>
                </div>
                <h2 aria-live="polite">
                  {done
                    ? turn.health.includes(0)
                      ? actor.name + " wins!"
                      : "Draw · Turn limit"
                    : n
                      ? "Turn " + n
                      : "Ready to duel"}
                </h2>
                {!turns.length ? (
                  <button className="gold" disabled={busy} onClick={battle}>
                    <Swords />
                    {busy ? "Preparing…" : "Start Battle"}
                  </button>
                ) : (
                  <>
                    <button
                      className="gold"
                      onClick={() => {
                        if (done) seek(0);
                        play(done || !playing);
                      }}
                    >
                      {playing && !done ? <Pause /> : <Play />}
                      {done ? "Replay" : playing ? "Pause" : "Resume"}
                    </button>
                    <div className="controls">
                      <button
                        title="Next turn"
                        disabled={done}
                        onClick={() => {
                          play(false);
                          seek(n + 1);
                        }}
                      >
                        <StepForward />
                      </button>
                      <button title="Reset battle" onClick={reset}>
                        <RotateCcw />
                      </button>
                    </div>
                    {done && <button onClick={battle}>New battle</button>}
                  </>
                )}
                <div className="speeds">
                  {[1, 2, 4].map((s) => (
                    <button
                      key={s}
                      aria-pressed={speed === s}
                      onClick={() => setSpeed(s)}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
                {error}
              </aside>
              {card(team[1], 1)}
            </div>
            <div className="panel">
              <h3>
                <ScrollText /> Combat log
              </h3>
              {!n ? (
                <p>
                  Choose your fighters and start the battle. Select any turn to
                  inspect its C# method.
                </p>
              ) : (
                <>
                  <div className="history">
                    {turns
                      .slice(0, n)
                      .reverse()
                      .map((t, k) => (
                        <button
                          key={n - k}
                          onClick={() => {
                            play(false);
                            seek(n - k);
                          }}
                        >
                          #{n - k}　{summary(t, n - k - 1)} <CodeXml />
                        </button>
                      ))}
                  </div>
                  <Source file={owner} method={turn.action} />
                </>
              )}
            </div>
          </>
        ) : (
          <div className="panel">
            <h3>
              <BookOpen /> The original assignment
            </h3>
            <p>
              The three fighters inherit from Character. The console assignment
              supplies their rules and the turn loop. The AI-assisted extension
              adds turn snapshots, a draw limit, an ASP.NET Core endpoint and
              this React replay. Explore the running project's C# below.
            </p>
            <nav>
              {Object.keys(lessons).map((f) => (
                <button
                  className={file === f ? "active" : ""}
                  key={f}
                  onClick={() => select(f)}
                >
                  {f}
                </button>
              ))}
            </nav>
            <Source file={file} />
          </div>
        )}
      </main>
      {edit !== null && (
        <Editor
          initial={team[edit]}
          close={() => configure(null)}
          save={(hero) => {
            reset();
            setTeam(team.map((h, i) => (i === edit ? hero : h)));
            configure(null);
          }}
        />
      )}
    </>
  );
}
function Editor({ initial, close, save }) {
  const [h, set] = useState(initial);
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(h);
        }}
      >
        <h2>Choose fighter</h2>
        <nav>
          {heroes.map((x) => (
            <button
              type="button"
              key={x.kind}
              className={h.kind === x.kind ? "active" : ""}
              onClick={() => set(x)}
            >
              {x.kind}
            </button>
          ))}
        </nav>
        <p>
          {h.name} · {h.skill}
        </p>
        {["health", "attack", "defense"].map((key) => (
          <label key={key}>
            {key}
            <input
              required
              type="number"
              min={key === "defense" ? 0 : 1}
              max={key === "health" ? 500 : 100}
              value={h[key]}
              onChange={(e) =>
                set({
                  ...h,
                  [key]: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            />
          </label>
        ))}
        <button className="gold">Apply & reset</button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </form>
    </dialog>
  );
}
createRoot(document.getElementById("root")).render(<App />);
