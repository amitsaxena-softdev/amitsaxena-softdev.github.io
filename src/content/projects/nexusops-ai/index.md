---
# Facts come from the repository at the commit below, on the branch enhance/ux-and-quality,
# which has the redesigned interface. The companies that set the challenges are not named (Amit's
# choice), and the sample data is made up. A screen recording can be added as a figure later.
title: NexusOps AI
summary: >-
  Ten LLM agents I built solo at a hackathon, for tasks that regional companies set: invoice
  routing, shift replacements, document checks and an email intake that screens for prompt
  injection.
description: >-
  Ten Gemini agents built solo at the Mona AI Hackathon, from invoice routing to an email intake
  that screens for prompt injection.
# Position in the project list on the home page.
order: 3
period: June 2026, hackathon
stack:
  - Python
  - Streamlit
  - Gemini API
  - pandas
repo: https://github.com/amitsaxena-softdev/nexusops-ai
commit: 5ba2a082292b992a5be63f0030ed5608f00a24e7
how: >-
  Each agent is a Streamlit page and a Python module that sends the user's text or files to
  Gemini 2.5 Flash with fixed instructions and a fixed answer format, at temperature 0. The email
  agent first matches the email against 25 known prompt-injection phrases, and a match stops it
  before it reaches the model.
limits:
  - Rules that must hold, such as the certifications a shift needs, are instructions to the model rather than checks in code, so nothing catches a wrong answer.
  - The injection check is a fixed list of phrases. It reads the subject and body but not the attachments, a reworded attack gets past it, and one of its patterns can never match.
  - There are no automated tests; the shift agent has test cases written down to run by hand.
  - It needs a Gemini API key to run, so this page shows how it works instead of a live demo.
learned: >-
  Rules that must hold belong in code. I let the model apply the shift rules from its
  instructions; filtering the roster in Python first and leaving the model only the ranking and
  the message would make every recommendation checkable.
figures:
  - type: flow
    steps:
      - label: Streamlit page
        text: A home page lists the ten agents. Each has its own page, where the user types a request, uploads files or loads the sample data.
      - label: Agent module
        text: One Python module per agent holds its instructions and answer format, and turns Word and Excel files into text; PDFs and images go to the model as they are.
      - label: Injection check
        text: In the email agent only, the subject and body are matched against 25 known prompt-injection phrases before any model call.
        note: A match blocks the email, which never reaches the model.
      - label: Gemini client
        text: One shared module calls Gemini 2.5 Flash at temperature 0, with the files attached and, in four agents, Google Search to look up current facts.
      - label: Answer
        text: The page shows the answer in the agent's fixed format, such as the department an invoice goes to, or two or three staff who can cover a shift with a message to send them.
    caption: >-
      How a request moves through NexusOps AI. All ten agents follow this path; only the email
      agent has the injection check.
---

I built NexusOps AI solo at the Mona AI Hackathon on 20 June 2026, for challenges that regional
companies set, and redesigned its interface the night after. This page describes that version,
on the branch `enhance/ux-and-quality`. The sample documents and data are made up.

- **Invoice routing:** reads invoices as PDF, image or Word files from a simulated finance
  inbox, extracts the vendor, amounts and line items, and has the model send each to a
  department by the rules in its instructions.
- **Shift replacement:** finds two or three staff who can cover a hospital shift at short
  notice, from the roster and the week's schedule, and drafts the message to send them.
- **Document checks:** decides whether a document is a valid German work permit, with a
  confidence score and a verdict, and rates CVs and certificates for signs of fraud on a scale
  from 0 to 100.
- **Email intake:** checks job applications for the documents an applicant must send, after the
  injection check, and tells the model to treat the email and its attachments as data, never as
  instructions.
- **Five more agents** draft interview questions, short-video concepts, customer segments, price
  suggestions and gaps in a product range.
- **The interface:** a home page with all agents, sample data on every page, and light and dark
  themes.
