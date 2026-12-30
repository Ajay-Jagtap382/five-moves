# Five Moves

A game that teaches object-oriented design (LLD) and system design (HLD) from the first class to an interview question you have never seen. It is for people who can already write simple code. The code in it is Java.

You help the people of a small town with their problems: a tea stall that mixes up orders, a gym desk, a bookshop bill. For each one you make the same five moves:

1. **Ask** what is really needed.
2. **Follow** one person through it, and write down the facts.
3. **Place** each fact in the class that should keep it.
4. **Break** your design with new requests, and find the decision that caused it.
5. **Explain** your choice aloud, with its cost.

If you get stuck there is a hint, then a smaller version of the problem, then one good answer with its reasons. After that you build it again with something new in it. Finished levels come back after one day, three days and seven days.

All seven stages are playable: 74 levels, and an interview hall with 22 questions.

## Run it

You need Node 22 or newer.

```
npm install
npm run dev      # play it at the address it prints
npm test         # rules, levels and progress
npm run java     # every Java task: red at the start, green with our answer (needs Java 17)
npm run build    # the website, in dist/
```

## Where things are

| Folder         | What is in it                                               |
| -------------- | ----------------------------------------------------------- |
| `src/levels`   | The levels, as data: story, facts, tests, hints, answers    |
| `src/engine`   | What plays a level: the board, the judge, the steps         |
| `src/art`      | The town and its people, drawn in SVG by code               |
| `src/progress` | Saving, joining two devices, and the cloud                  |
| `cloud`        | The rules that protect each player's record                 |
| `java`         | The Java files of stage 3, with their tests and our answers |
| `tests`        | Tests                                                       |

To add a level, write a file in `src/levels` and add it to `src/levels/index.ts`. The tests check that its good answer holds, and that every wrong placement gets a reply.

## Phone and laptop in sync

The game saves in the browser. To keep several devices the same, it can use a free Firebase project with Google sign-in. [cloud/README.md](cloud/README.md) has the steps. Without one, the game works the same and progress can be moved with a file.
