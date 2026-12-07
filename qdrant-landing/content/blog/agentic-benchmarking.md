---
draft: false
title: "Doing the Cooking by the Book: Benchmarking Tips in the Age of Agents"
short_description: "A guide on how to keep your benchmarks rigorous while still enjoying the fast iteration pace agents can give you."
description: "Agents have revolutionized the way we make software, including the benchmarks to measure it: as the humans who made them, though, agents tend to be lazy. In this blog post, I'll show how to keep your benchmarks rigorous and reproducible while still benefitting from the speed of your agents."
preview_image: /blog/agentic-benchmarking/hero.jpg
social_preview_image: /blog/agentic-benchmarking/preview/social_preview.jpg
title_preview_image: /blog/agentic-benchmarking/preview/title.jpg
small_preview_image: /blog/agentic-benchmarking/preview/preview.jpg
date: 2026-12-07T00:00:00Z
author: Clelia Bertelli
author_profile: clelia-bertelli
featured: false
tags:
  - ai-agents
  - benchmark
---

AI agents are an amazing tool for software development: they're fast, they're tireless, and they can produce an enormous quantity of code in a short period of time, often reducing the time-to-ship dramatically.

These same qualities make them perfect for benchmarking: where humans have a limited capacity to create experiments and tests, agents have a much higher code throughput, so they can "brute force" their way into exploring roads and running experiments that humans, for lack of physical time, would probably never get to.

On the surface, this sounds great, but there is, as always, a tradeoff: if you're not very careful, agents tend to "slack off", trading rigor for speed. This doesn't happen because agents can't be rigorous, but because they mostly mimic human behavior and examples: sometimes they're lazy, sometimes they're eager to get to the result, and so they cut corners. More rarely, the lack of rigor derives from a shallow knowledge of the internals of the system they are benchmarking.

At Qdrant, I spend a lot of time with benchmarks and agents, so in this blog post I'll guide you through how to survive your agent's (and your own) laziness and ensure that your measurements are rigorous and sound.

## What Is a Benchmark?

Quoting the definition given by the [University of Hildesheim](https://www.uni-hildesheim.de/en/software-systems-engineering-sse/research/projects/spass-meter/benchmarking/):

> Benchmarking of a software system aims at determining software product metrics to make systems comparable, to show performance improvements, etc. Akin to scientific results, benchmarking results shall be repeatable and reproducible.

A benchmark is composed of three parts:

- The *system*: the piece of software you want to measure
- The *experiments*: the reproducible tests you run to measure the system
- The *metrics*: the way you report measurements and observations, derived from the raw data the experiments produce

Each of these components has hidden pitfalls that make your measurements unreliable or plainly wrong. These pitfalls multiply when you're not the one writing the code, and they can slip through review because they're generally subtle. So let's go component by component and see how to make sure that agents are "doing the cooking by the book".

{{< island
    path="content/headless/blog/agentic-benchmarking/pipeline"
    ratio="560 / 446"
    title="The three parts of a benchmark and the step in each where an agent is most likely to cut corners."
>}}
![The system, the experiments, and the metrics of a benchmark, with five steps as stacked bands: know its internals, use real data, write the spec first, run and repeat, and generate the report with code from saved raw data.](/blog/agentic-benchmarking/benchmark-pipeline.svg)
{{< /island >}}

## Know Thy System

Whether you're handwriting your benchmarks or letting an agent YOLO them, one principle always holds: you have to know the system you are measuring, down to the internals of how it works. This lets you separate what looks suspicious from what matches your expectations, and catch experimental setup errors early.

Agents may not know the internals well enough to tell anomalous results from known behavior, so they tend to embed assumptions about the system in the code they write. To counter this, force the agent to fetch the documentation of the system you are testing, to read its source (when available, as for Qdrant), or to explore the SDK it uses for testing. Then, when the agent produces the code, instruct it to link the source backing each piece in a comment. This gives you an external pointer to what the agent was "thinking" during review and, when the same codebase is approached later with a fresh context window, it gives the agent starting points to check the code and understand its functionality.

So, before you even start planning experiments with your agent, make sure you both have a good grasp of what is going on *inside* your system and how it can affect your measurements, so that you can write code that tackles the system's behavior directly instead of working around it once your experiments start producing nonsense.

## Control Your Data

Input data can drastically influence your experiments. This is especially true for vector search benchmarks, where changing the dataset or the embedding model can turn your results upside down, so you need to know exactly what is going into the system.

This is particularly relevant with agents, given that they *love* synthetic data. It's convenient from their standpoint for two reasons: synthetic data are cheap to produce at scale (500,000 random embeddings with NumPy or Torch take a fraction of the time an embedding model needs to process real texts) and, most importantly, they don't require waiting for long downloads of big datasets. The agent might warn you that the measurements are synthetic, but at that point the temptation to use the results is there, and sometimes the human gives in.

But not here: you're doing the cooking by the book, remember? If you don't want your results to fall apart in the real world, be clear from the beginning: no synthetic data, only real data. Even better, download the dataset yourself and hand it to the agent, so that all the data is readily available and there is no waiting time to tempt it. Agents know many popular benchmarking datasets and can search the literature for domain-specific ones, so if you're unsure what to download, brainstorm with them: what matters is that you know what you're using, and that you're not trusting non-real-world data on real-world problems.

{{< accordion >}}
- title: Extra tip for information retrieval benchmarks

  content: |
    If you're working with information retrieval benchmarks, you will want to measure quality with metrics like nDCG and recall, which require a "ground truth". Where possible, use the official queries and relevance annotations of the dataset. If those are lacking, don't let the agent generate the ground truth synthetically: compute it with brute-force search using libraries like NumPy or Torch (agents are very good at writing the code for it, and even optimized kernels to speed it up).
{{< /accordion >}}

## Design Everything Up Front

Scoping your experiments up front rather than leaving them to the agent is nothing revolutionary: spec-driven development in AI coding has been discussed for a long time, so it's familiar territory.

Unlike with an application, though, where a spec mismatch can be caught through user testing and fixed with another round of iteration, benchmarks are extremely sensitive to it: experiments are often long-running, and discovering after the fact that you didn't record some important data, or that the conditions were suboptimal, means re-running them, which costs time and money.

So how do you prevent spec misalignment? There are a few measures to apply *before* and *after* your agent writes the code.

*Before*

- **Define testing targets**: specify the parts of the system to test (for Qdrant, that might be retrieval, indexing, writes, or deletions) and the scale at which to test them (how many requests per second should the client send? how many points should be uploaded? how long should the system stay idle before we measure a cold query?).
- **Define testing methods**: specify how experiments interact with the system. In client-server settings, think about concurrent versus sequential reads and writes, or open versus closed clients (an open client sends requests on a schedule independent of the completion of previous ones, a closed client waits for completion before sending more). In search engines, you might also tune where the data lives (disk, memory, or remote object storage when supported), the indexing and search hyperparameters, or the CPU budget.
- **Define measurements and metrics**: when testing Qdrant, I usually want throughput, latency, and retrieval quality. Be specific about *measurements*, especially latency: agents tend to measure only client latency and discard server latency, so ask for it upfront. Measurements are raw data, which you should always have your agent save so you can re-analyze it without re-running the benchmark. They are then reported through *metrics*, like recall, MRR, or nDCG for search quality, and min/p50/p95/p99/max for latency. Probably skewed by human examples, agents tend to report only a subset, like p50 for latency or the average for recall, so push them to report the full picture, percentiles for quality metrics included (an average recall@10 of 95% can hide a few terrible queries behind many good ones). In general, nudge your agents to over-report: it's easy to cut back when you have too much data, but you can't make up measurements you don't have.

*After*

- **Read the code**: you don't need to read 100% of it (some utility functions or very intuitive code can be skimmed), but you need to understand 100% of what you read, and to stop at the parts you don't understand and ask the agent to clarify them in comments. If you'd rather not go through the codebase, ask the agent for a document that walks you linearly through the experimental setup, reporting the code of each step *verbatim*: you get explanation and core code without hopping across files.
- **Repeat experiments**: nothing catches inconsistencies like running an experiment again and seeing conflicting results. If the second run doesn't support the conclusions of the first, most probably something is broken in your testing code (assume that before blaming the system, unless you know otherwise).

## Produce Deterministic Reports

Once you have raw data, the temptation to ask your agent for a report is very strong: it's much faster than reading through the data yourself, and you often get a shareable artifact you can paste into a Slack message.

The problem is that this approach is neither repeatable nor deterministic. The way results are presented is arguably the most important piece of a benchmark, since raw data without aggregation and interpretation tells you nothing, and after all the energy spent making the benchmark code reliable, I want the presentation to stay consistent no matter who reproduces the benchmark or when, so that differences can be caught at a glance.

Visualization libraries like Plotly or Matplotlib cover most needs, so it is much better (and probably more token efficient in the long run) to ask the agent to go "code mode" and write the code that generates the charts, rather than having each person who handles the results ask the agent for charts every time, perhaps with different styles and slightly different interpretations. A deterministic report also gives a neutral framing of the data: there is no way to skew it with a prompt, because the same results always produce the same charts.

## Conclusion

By now, you should have an idea of what "doing the cooking by the book" means: you don't have to be hyper-fixated on controlling every step of your agent, but you do need a strong understanding of the core steps. The more control you give up, the higher the risk that your benchmarks won't be rigorous, repeatable, or reproducible. Understanding what your agent has done won't save you from mistakes, *errare humanum est* after all, but it will tell you where a mistake might be hiding and what you can do to avoid it next time. Until then, happy benchmarking!
