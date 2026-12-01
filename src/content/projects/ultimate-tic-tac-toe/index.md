---
# Facts come from the game's README at the commit below, and the playable engine on the page is
# built from that commit: run npm run engine after changing it (see docs/EDITING.md).
title: Ultimate Tic-Tac-Toe
summary: >-
  Tic-tac-toe where every square is another game of tic-tac-toe, in pure Java, with a computer
  opponent that uses Monte Carlo Tree Search. The page runs the same engine in the browser.
description: >-
  Play Ultimate Tic-Tac-Toe against a Monte Carlo Tree Search opponent: a Java engine compiled to
  JavaScript, running in your browser.
order: 1
period: 2023, rebuilt 2026
stack:
  - Java
  - Swing
  - JUnit
  - Gradle
  - GitHub Actions
repo: https://github.com/amitsaxena-softdev/Ultimate-Tik-Tac-Toe
commit: fa7bd121e41ebffbe976319d3358f37500543edd
how: >-
  The engine stores each small board as two 9-bit masks, so finding three in a row is one lookup
  in a 512-entry table and copying a game takes a few array copies. The computer player uses Monte
  Carlo Tree Search: it plays thousands of random games to the end and picks the move its search
  visited most, with the UCT formula balancing promising moves against rarely tried ones.
limits:
  - The computer has no opening knowledge or hand-written rules; its strength comes only from random games played to the end.
  - Each move's search starts from scratch; the search tree is not kept between moves.
  - Hard stops after 1.5 seconds, so its strength depends on the machine, and a browser runs fewer simulations than the desktop app.
  - Playing a friend on the same screen, or watching two computers play, is only in the desktop version.
learned: >-
  Keeping the rules apart from the interface paid off twice: the engine could be tested on its own,
  and it now runs in a browser with only its random number generator swapped.
figures:
  - type: game
    caption: >-
      The repository's engine and computer player, compiled from Java to JavaScript and running in
      a Web Worker, so the page keeps responding while the computer thinks. The counter shows how
      many random games its search played for the move.
    release: https://github.com/amitsaxena-softdev/Ultimate-Tik-Tac-Toe/releases/latest
    labels:
      board: Game board
      numbering: Boards and cells are numbered 1 to 9, left to right and top to bottom.
      side: Play as
      sideX: X, moves first
      sideO: O
      level: Computer strength
      perMove: '{count} simulations per move'
      perTime: 'as many simulations as fit in {seconds} s'
      newGame: New game
      subboard: 'Board {board}'
      subboardWon: 'Board {board}, won by {player}'
      subboardDrawn: 'Board {board}, drawn'
      cell: 'Cell {cell}, {mark}'
      empty: empty
      simulations: Simulations
      loading: Starting the engine.
      yourMoveForced: 'Your move, in board {board}.'
      yourMoveAny: Your move, in any highlighted board.
      thinking: The computer is thinking.
      computerMoved: 'The computer played board {board}, cell {cell}, after {count} simulations.'
      won: You won.
      lost: The computer won.
      draw: Draw.
      failed: The engine could not start. Reload the page to try again.
      noScript: Turn on JavaScript to play here, or
      download: download the desktop version.
  - type: image
    src: ./desktop.png
    alt: A game in progress against the computer in the desktop version; the board the player must use is highlighted in blue
    caption: The desktop version, drawn with Swing, which also lets two people play on one screen or two computers play each other.
---

The project started in 2023 as a _Programmierung 2_ course project at Saarland University. In 2026
I rebuilt it with AI assistance: a new engine, the Monte Carlo Tree Search opponent, tests and CI.

- **Engine (`uttt.engine`):** the rules and the state, with no interface or AI code. It validates
  moves, tracks which board must be played next and detects wins and draws, and it plays about
  190,000 complete random games per second on a MacBook Air M1.
- **Computer player (`uttt.ai`):** Monte Carlo Tree Search with the UCT rule. The three levels
  differ only in their search budget.
- **Desktop app (`uttt.ui`):** Swing. The search runs in the background on a copy of the game, so
  the window never freezes, and starting a new game interrupts it.
- **Tests and CI:** 70 JUnit tests, among them 1,000 random games checked for consistency, run on
  Java 17, 21 and 25 for every push.

### The version on this page

The engine and the computer player are the repository's Java code, compiled to JavaScript with
TeaVM; only the board is new. The differences from the desktop app:

- It uses `java.util.Random` instead of `SplittableRandom`, which TeaVM does not have: the same
  search with a different sequence of random numbers.
- Hard has 1.5 seconds per move, and a browser runs fewer simulations in that time than the desktop
  app. Easy and Medium have a fixed number of simulations and play as on the desktop.
- The search runs in a Web Worker, so the page keeps responding. A new game ends the worker, where
  the desktop app interrupts a thread.
- The board is HTML, because Swing cannot run in a browser.
