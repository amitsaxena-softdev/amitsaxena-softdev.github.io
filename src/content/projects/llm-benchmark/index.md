---
# Facts and numbers come from the repository at the commit below: the README, results/report.md
# and results/for_loop_false_positives.md. The GPT-4 scores were also recomputed from the
# repository's data; the Llama scores come from the report, since its labels are not committed.
# Never quote GPT-4's for-loop false-positive rate on its own: most of those cases are blind
# spots of the reference (Figure 2 shows why).
title: LLM Benchmark for Code Analysis
summary: >-
  A seminar project that checks how far LLM labels for code can be trusted: GPT-4 and Llama 3.1
  against Python's syntax tree, on 4,725 solutions to programming problems.
description: >-
  How reliable are LLM labels for code? GPT-4 and Llama 3.1 checked against Python's syntax tree
  on 4,725 solutions, with the reference's own limits.
# Position in the project list on the home page.
order: 2
period: 2026, seminar project
stack:
  - Python
  - ast
  - Groq API
  - DeBERTa
  - Streamlit
repo: https://github.com/amitsaxena-softdev/ast-llm-benchmark
commit: f2ed96b7d38eff0a8bf0b11bdacabcce49f8593d
how: >-
  Python's ast module parses each solution and records which of six techniques it contains,
  such as for loops, recursion or calls to sorted(); these labels are the reference. The
  pipeline compares two LLM judges with it, technique by technique: the GPT-4 labels that ship
  with the NeoCoder dataset, and a live run of Llama 3.1 8B on a sample of 60 solutions.
limits:
  - The syntax tree sees only what Python parses as code, so a loop inside a string that exec() runs is invisible to it, and it counts for statements only, not the for clauses of comprehensions.
  - GPT-4's labels never use the words lambda or list comprehension, so its zeros there show a gap in the label set, not code it missed.
  - Llama labelled a sample of 60 solutions because of the free API's rate limit, so its scores support GPT-4's rather than compare with them one to one.
  - Recursion appears in only 3 of the 4,725 solutions, so a single label moves its scores a lot.
  - Only Python counts, 4,725 of the dataset's 5,970 solutions.
learned: >-
  A reference needs checking too. The syntax tree was exact about the code it could see, but
  blind to loops inside strings and comprehensions, and that explained most of the errors first
  blamed on GPT-4.
figures:
  - type: scores
    heading: Technique
    control: Score
    categories:
      - for loop
      - while loop
      - recursion
      - list comprehension
      - lambda
      - sorting
    series:
      - label: GPT-4 labels, 4,725 solutions
        scores:
          F1: [0.988, 0.932, 0.286, 0, 0, 0.803]
          Precision: [0.978, 0.998, 0.182, 0, 0, 0.984]
          Recall: [0.998, 0.875, 0.667, 0, 0, 0.679]
      - label: Llama 3.1 8B, 60 solutions
        scores:
          F1: [0.974, 1, 1, 0.909, 1, 0.96]
          Precision: [0.965, 1, 1, 0.833, 1, 0.923]
          Recall: [0.982, 1, 1, 1, 1, 1]
    caption: >-
      How well each judge's labels agree with the syntax tree, per technique. GPT-4's labels come
      with the NeoCoder dataset and cover all 4,725 Python solutions; Llama 3.1 8B Instant
      labelled a sample of 60, chosen to include every technique, so the two columns do not
      compare one to one. GPT-4's zeros for list comprehension and lambda mean its label set has
      no such label.
  - type: bars
    heading:
      label: What the solution contains
      value: Solutions
    rows:
      - label: Its code repeated in a string, run by exec()
        value: 66
      - label: A comprehension or generator
        value: 22
      - label: Only while loops
        value: 2
      - label: No loop at all
        value: 13
    caption: >-
      The 103 solutions that GPT-4 labels "for loop" although the syntax tree finds no for
      statement in them, by what they contain. In 88, the solution does iterate, where the
      reference cannot see it (inside a string) or does not count it (a comprehension). Only 15
      are clear labelling errors.
---

A project for the Seminar on Generative AI for Creativity at Saarland University, summer
semester 2026, taught by the Machine Teaching group at MPI-SWS. Benchmarks of creative coding,
such as NeoCoder, ask an LLM which techniques a program uses and score creativity from those
labels. The project asks how far such labels can be trusted, using a reference that involves no
model.

- **The reference:** a visitor over Python's syntax tree labels six techniques in every
  solution: for loops, while loops, recursion, list comprehensions, lambdas and sorting calls.
  The same code always gets the same labels.
- **Two judges:** the GPT-4 labels that ship with the NeoCoder dataset, for all 4,725 Python
  solutions to 198 Codeforces problems, and Llama 3.1 8B Instant through the Groq API, on a
  sample of 60 solutions chosen to include the rare techniques.
- **Measures:** accuracy, precision, recall, F1 and the rates of false positives and misses per
  technique, and how label errors change the diversity scores that creativity benchmarks
  compute per problem.
- **Embeddings:** for two solutions to the same problem, DeBERTa embeddings explain only about
  5% of how similar their structure is (Pearson r = 0.227), so they cannot replace the
  structural check.
- **A dashboard** in Streamlit runs the pipeline and shows the results.

Going through GPT-4's for-loop errors one by one later showed that most are blind spots of the
reference, not mistakes of the model (Figure 2). The repository's README lists the reference's
limits, and a script in it sorts and lists all 103 cases.
