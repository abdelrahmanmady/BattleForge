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
  SquareTerminal,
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
function colorLine(line) {
  const tokens = line.match(/\/\/.*|\$?"[^"]*"|\w+|\s+|./g) ?? [];
  return tokens.map((word, i) => {
    let kind;
    if (word.startsWith("//")) kind = "comment";
    else if (word.includes('"')) {
      return (
        <span key={i} className="literal">
          {word.split(/(\{[^{}]+\})/g).map((part, j) =>
            j % 2 ? (
              <span key={j} className="expression">
                {colorLine(part)}
              </span>
            ) : (
              part
            ),
          )}
        </span>
      );
    } else if (
      /^(if|else|while|switch|case|default|break|return|throw)$/.test(word)
    )
      kind = "flow";
    else if (
      /^(public|private|protected|internal|abstract|virtual|override|sealed|class|void|int|string|is|new|using|namespace|record|null|get|set|init|this)$/.test(
        word,
      )
    )
      kind = "keyword";
    else if (/^\d+$/.test(word)) kind = "number";
    else if (
      /^(Character|Dragon|Mage|Warrior|TextWriter|Math|Engine|Turn|Console|Random|Action|NotSupportedException)$/.test(
        word,
      )
    )
      kind = "type";
    else if (tokens[i + 1] === "(" && /^\w/.test(word)) kind = "method";
    else if (/^[a-z]/.test(word)) kind = "variable";
    return kind ? (
      <span key={i} className={kind}>
        {word}
      </span>
    ) : (
      word
    );
  });
}

// The API provides turn snapshots, so replay only statements on the observed branch.
function Source({ file, method, turn, hit, playing, speed }) {
  const src =
    sources[
      "../" + (file === "Engine" ? "Services" : "Data") + "/" + file + ".cs"
    ];
  const all = src.split(/\r?\n/);
  const start = method
    ? all.findIndex((line) => line.includes("void " + method + "("))
    : 0;
  const end = method
    ? all.findIndex((line, i) => i > start && line === "        }") + 1
    : all.length;
  const lines = all
    .slice(start, end)
    .map((line) => (method ? line.replace(/^        /, "") : line));
  const path = [];
  if (turn) {
    let alternate = false;
    lines.forEach((line, i) => {
      const text = line.trim();
      if (text === "else") alternate = true;
      if (
        text.startsWith("int damage") ||
        text.startsWith("if (") ||
        text.startsWith("DefensePoints +=") ||
        (text.startsWith("target.TakeDamage") && hit) ||
        (text.startsWith("Output.") &&
          (method === "Defend" || alternate !== hit))
      )
        path.push(i);
    });
  }
  const [step, advance] = useState(0);
  useEffect(() => {
    if (!playing || step >= path.length - 1) return;
    const timer = setTimeout(
      () => advance((s) => s + 1),
      1400 / (speed * path.length),
    );
    return () => clearTimeout(timer);
  }, [playing, step, speed, path.length]);
  const current = path[step];
  return (
    <>
      <h3>{file}.cs</h3>
      {!method && <p>{lessons[file]}</p>}
      <pre className="editor">
        {lines.map((line, i) => (
          <span
            key={i}
            className="sourceRow"
            aria-current={i === current ? "step" : undefined}
          >
            <span aria-hidden="true" className="gutter">
              {start + i + 1}
            </span>
            <span className="statement">{colorLine(line)}</span>
          </span>
        ))}
      </pre>
      {turn && (
        <div className="trace">
          <span>Replay · Line {start + current + 1}</span>
          {!playing && path.length > 1 && (
            <button onClick={() => advance((step + 1) % path.length)}>
              {step === path.length - 1 ? "First line" : "Next line"}{" "}
              <StepForward size={15} />
            </button>
          )}
        </div>
      )}
      {method && <p>{lessons[file]}</p>}
    </>
  );
}
function ConsoleLog({ turns, n, onSelect }) {
  const screen = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = screen.current;
    el.scrollTop = el.scrollHeight;
  }, [n]);
  return (
    <div className="terminal" role="region" aria-label="Battle log">
      <div className="caption">
        <SquareTerminal size={17} /> Command Prompt —
        CharactersBattleProject.exe
        <span aria-hidden="true">─　□　×</span>
      </div>
      <div className="screen" ref={screen}>
        {n === 0 ? (
          <div>C:\BattleForge&gt;CharactersBattleProject.exe</div>
        ) : (
          turns.slice(0, n).map((t, i) => (
            <button
              key={i}
              title={"Inspect turn " + (i + 1)}
              onClick={() => onSelect(i + 1)}
            >
              {t.transcript}
            </button>
          ))
        )}
        <span className="cursor" aria-hidden="true" />
      </div>
    </div>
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
    const timer = setTimeout(() => done ? play(false) : seek(n + 1), 1500 / speed);    return () => clearTimeout(timer);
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
      <main className={page === "Arena" ? "arena" : undefined}>
        <small className="eyebrow">
          {page === "Arena" ? "Turn-based combat" : "From console to browser"}
        </small>
        <h1>{page === "Arena" ? "Battle Arena" : page}</h1>
        {page === "Arena" ? (
          <>
            <div className="duel">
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
              <div className="panel inspector">
                <small>
                  <CodeXml size={18} />{" "}
                  {turn
                    ? "Turn " + n + " · " + turn.action
                    : "C# · Attack preview"}
                </small>
                <Source
                  file={
                    turn
                      ? owner
                      : team[0].kind === "Dragon"
                        ? "Dragon"
                        : "Character"
                  }
                  key={n}
                  turn={turn}
                  playing={playing}
                  speed={speed}
                  hit={turn?.health.some(
                    (hp, i) => hp < (turns[n - 2]?.health[i] ?? team[i].health),
                  )}
                  method={turn?.action ?? "Attack"}
                />
              </div>
              <ConsoleLog
                turns={turns}
                n={n}
                onSelect={(index) => {
                  play(false);
                  seek(index);
                }}
              />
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
