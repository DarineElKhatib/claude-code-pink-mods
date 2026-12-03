# burn-cat

A cute cat above the prompt that plays with its ball of yarn when Claude has been idle for a while, whose mood follows the burn meter, with the session's usage beside it.

```
    /\_____/\                  /\_____/\                  /\_____/\  !
   /  ^   ^  \                /  o   o  \                /  O   O  \
  ( ==  ω  == )              ( ==  -  == )              ( ==  o  == )
   )    ♡    (                )         (                )         (
  (           )              (           )              (           )
 ( (  )   (  ) )            ( (  )   (  ) )            ( (  )   (  ) )
(__(__)___(__)__)(@)       (__(__)___(__)__)(@)       (__(__)___(__)__)(@)
     happy                      neutral                     scared
     < 25%                      25–50%                      > 50%
```

It sits still while Claude works. Once 20 minutes pass with no turn, it bats the ball in every mood: paw up, swat, the ball rolls off and back. The next turn sits it still again, and the 20 minutes count afresh from that turn's end.

```
  (           )_          (           )               (           )
 ( (  )   (  ) )_)       ( (  )   (  ) )\            ( (  )   (  ) )
(__(__)___(__)__)(@)    (__(__)___(__)__) ~ (@)    (__(__)___(__)__)  (@)
```

Beside the cat, one line per figure that has a reading:

```
5h       42%
week     10%
context  23%
cost     $1.23
```

`5h` and `week` are the subscription's rate-limit windows (a Claude gateway's spend limit shows as `spend`), `context` is how full the context window is, and `cost` is the session's spend. Off a subscription only `context` and `cost` show.

The meter is filled the way [burn-meter-pink](../burn-meter-pink) fills its bar: on a subscription, how much of the 5-hour window you have used; without one, the session's spend, log-scaled so $100 is full. burn-cat works this out on its own, so it runs with or without burn-meter-pink installed. `/burn demo` only animates burn-meter-pink's own band and does not move the cat.

## What the hooks do

The cat reads only the session's usage numbers, which Claude Code reports to the mod. It never reads your files, your environment variables or your credentials, never runs a process, and never sends anything off your machine.

- `session.start`: reads the session's current usage once, so a resumed session starts with the right mood, and starts the 20-minute wait after which the cat plays, its ball moving about three times a second.
- `turn.start`, `turn.complete`: sit the cat still while a turn of the main conversation runs, and start the 20-minute wait again when it ends.
- `session.measure`: updates the cat after each turn and whenever a rate-limit window moves.
- `ui.render`: draws the cat and the usage figures in a row above the prompt.

It stores nothing between sessions.

## Install

In a Claude Code session:

```
/plugin install burn-cat --marketplace DarineElKhatib/claude-code-pink-mods
```

Or load this folder for one session: `claude --plugin-dir ./burn-cat`

## What it reaches

| Mod | Network | Runs processes | Files | Calls a model | Sends data anywhere |
| --- | --- | --- | --- | --- | --- |
| burn-cat | No | No | No | No | No |

Run `claude plugin validate ./burn-cat` to list every event it hooks and every call it makes. MIT licensed.
