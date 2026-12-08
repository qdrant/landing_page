---
draft: false
title: "Can Your Agent Be Trusted On Benchmarks?"
short_description: "A guide to keeping benchmarks rigorous and reproducible while still benefiting from the iteration speed agents give you."
description: "Agents speed up benchmarking but tend to cut corners that lead to unreliable results. Learn how to keep your agent's benchmarks rigorous and reproducible by knowing the system, controlling your data, designing experiments up front, and reporting deterministically."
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

I was recently benchmarking search throughput and latency for Qdrant Cloud and [Serverless](https://qdrant.tech/serverless/), and the results looked great: with 64 clients sending requests to the collection, both delivered essentially the same performance, at ~750 queries per second and a p99 of ~140ms. They looked too good to be true, and they were. When writing the benchmark code, my agent had made two classic mistakes that humans have been making since benchmarks were born: it used closed clients, and it reported only client latency.

A closed client sends a request, waits for it to complete, and only then sends the next one, which causes _coordinated omission_: when the system stalls, the client waiting on it records a single bad measurement and then keeps recording good ones as soon as the system recovers, so the stall barely shows up in the results. Client latency is subtler, because it adds the network round trip and the client overhead to the time spent inside Qdrant. That is the latency a user actually experiences, so it deserves a place in the report, but without the _server_ latency you can't tell how much of the response time was Qdrant searching and how much was just travelling.

As soon as I switched to a fixed-rate client (requests leave on a schedule, independently of whether previous ones completed) and started reporting server-side latency, the picture changed completely: at 100 requests per second, Serverless had a p99 _server_ latency of 114ms, while Cloud was at 2ms. Nothing, in the previous run, pointed to errors in the code or measurements, which is _the_ danger in these situations: agents can skew your benchmarks with subtle measurement mistakes that, unlike traditional software bugs, don't show up with a loud crash and a stack trace. The good news is that a few preventive measures keep your agent rigorous, and in this post I'll walk you through them, spanning the three components of a benchmark: the *system*, the *experiments*, and the *metrics*.

{{< island
    path="content/headless/blog/agentic-benchmarking/pipeline"
    ratio="560 / 446"
    title="The three parts of a benchmark and the step in each where an agent is most likely to cut corners."
>}}
![The system, the experiments, and the metrics of a benchmark, with five steps as stacked bands: know its internals, use real data, write the spec first, run and repeat, and generate the report with code from saved raw data.](/blog/agentic-benchmarking/benchmark-pipeline.svg)
{{< /island >}}

## Know Thy System

When I let my agents write my benchmarks, I frequently run into one specific behavior: the agent starts from a few, often implicit, assumptions about the system it is testing and embeds them directly in the code, and, once the system responds differently from what it expected, it works _around_ the issue rather than trying to understand what went wrong _inside_ the system.

This happens because the agent doesn't know how the system works down to its internals, and Qdrant Cloud offers two good examples. After an upload, it needs some time to complete its background optimizations, and until then search is slower. Vectors, by default, are kept cold on disk, so they need to be warmed up in the OS page cache before search is really fast.

An agent that knows neither will embed in its code the assumption that search can start right away, which holds for a system like Serverless, where data lives in object storage and is provided on demand when traffic comes in, but penalizes every first cold run of Qdrant Cloud against the following ones. The result is nonsense numbers: in one of my runs, standalone hybrid search throughput came out at a third to half of hybrid search with formula query boosting, which cannot be right, since the second does more work.

The main way to avoid this is to force the agent, even before it starts writing code, to read a source of truth about the system: the documentation, the code of an SDK used to talk to it, or even the source code of the system itself (when available, like for Qdrant). Once the agent is writing code, also instruct it to leave comments linking to the documentation where each piece of information came from. This helps you, when reviewing, to know what the agent was "thinking" and, at the same time, helps the agent understand what the code is about when it has to work on the codebase from a fresh context window.

Doing this saves a lot of back and forth and a lot of pointless runs where hidden assumptions turn results into garbage, so take the time to get to know the system before benchmarking it, and to explain it to the agent (or to let it explore).

## Control Your Data

When my colleagues and I were first designing the interface for [approximate sparse search](/articles/sparse-query-cutting/), I wanted to run some experiments on the performance of query cutting (shortening a sparse query to its most relevant dimensions, so that it walks fewer posting lists in the inverted index), so that I could present it as a possible solution. I delegated these experiments to my agent, which came back with very promising results in terms of retained recall and speedup.

As it turns out, the agent had used synthetic data that were particularly well suited to query cutting, as they followed a [Zipfian distribution](https://en.wikipedia.org/wiki/Zipf%27s_law), where a few terms hold lots of relevance and most don't hold any. In the real world, neural sparse models (which are the ones query cutting works on) don't follow this distribution, or at least not so neatly, and have other properties that made the results a little less shiny than the agent had promised.

And here is the core of the data pitfall: your agent will push to use synthetic data, since they are much cheaper to generate than a real dataset is to download (which takes a long time and lots of space), and the temptation to just use them is very strong. After all, synthetic data are cheap also for us humans at the steering wheel: we can get to our destination faster, and we get the sense that we might be modeling or simulating our domain better (like with the Zipfian distribution above). But synthetic data are oftentimes a very different (and more optimistic) version of real ones, and, once your system is in production, the inputs it will receive won't be randomly generated and well-controlled.

So you should grab the steering wheel back and nudge your agent toward real-world data: it helps, in this case, to have the dataset already downloaded, so the agent doesn't fall into the temptation of saving time by generating synthetic data, and, if you're unsure which dataset to use, agents have a good knowledge of widely used datasets (such as BeIR or MIRACL), and they're very effective at researching the literature to find more domain-specific ones when needed.

{{< accordion >}}
- title: Extra tip for information retrieval benchmarks

  content: |
    If you're working with information retrieval benchmarks, you will want to measure quality with metrics like nDCG and recall, which require a "ground truth". Where possible, use the official queries and relevance annotations of the dataset. If those are lacking, don't let the agent generate the ground truth synthetically: compute it with brute-force search using libraries like NumPy or Torch (agents are very good at writing the code for it, and even optimized kernels to speed it up).
{{< /accordion >}}

## Design Everything Up Front

As we saw at the beginning, agents are not (yet) mind readers: if you don't specify which type of latency, for example, they might do the lazy (human) thing of just using the client one. This might seem a small mistake, but it's actually a pretty big deal with benchmarks: spec misalignment translates into wasted runs (which cost compute, time, and money), since you can't make up data that you didn't record.

It is much better to prevent spec misalignment altogether, or at least to catch it before your benchmarks run, and there are a few measures I found effective that you can apply *before* and *after* your agent writes the code.

*Before*

- **Define testing targets**: specify the parts of the system to test (for Qdrant, that might be retrieval, indexing, writes, or deletions) and the scale at which to test them (how many requests per second should the client send? how many points should be uploaded? how long should the system stay idle before a cold query is measured?).
- **Define testing methods**: specify how experiments interact with the system. In client-server settings, think about concurrent versus sequential reads and writes, or open versus closed clients (an open client sends requests on a schedule independent of the completion of previous ones, a closed client waits for completion before sending more). In search engines, you might also tune where the data lives (disk, memory, or remote object storage when supported), the indexing and search hyperparameters, or the CPU budget.
- **Define measurements**: when testing Qdrant, I usually want throughput, latency, and retrieval quality, and I am specific about how each is measured, especially latency: agents tend to measure only client latency and discard server latency, so ask for both upfront. Measurements are raw data, so always have your agent save them, to be able to re-analyze them without re-running the benchmark.
- **Define metrics**: metrics are how raw data gets reported, like recall, MRR, or nDCG for search quality, and min/p50/p95/p99/max for latency. Probably skewed by human examples, agents tend to report only a subset, like p50 for latency or the average for recall, so push them to report the full picture.

*After*

- **Read the code**: you don't need to read 100% of it (utility functions and very intuitive code can be skimmed), but you need to understand 100% of what you read, so stop at the parts you don't understand and ask the agent to clarify them in comments. If you'd rather not go through the codebase, ask the agent for a document that walks you linearly through the experimental setup, reporting the code of each step *verbatim*, so you get explanation and core code without hopping across files.
- **Repeat experiments**: nothing catches inconsistencies like running an experiment again and seeing conflicting results. If the second run doesn't support the conclusions of the first, most probably something is broken in your testing code (assume that before blaming the system, unless you know otherwise).

## Produce Deterministic Reports

Once I'm done with a run, I need a way to share the results with others: this is arguably the most important piece of a benchmark, because raw data without aggregation and interpretation carries very low value. What I often find myself doing is to just ask the agent for a shareable artifact: it's fast, and the agent gets back to you with a URL that already comes with sharing policies and can easily be pasted in Slack.

There is a big problem with this approach, though: it is not reproducible. A script that uses a visualization library to produce charts from the data is deterministic: it will always produce the same outputs given the same inputs, no matter who is running it. An agent might change the type of charts it uses or decide to focus on one thing and discard another, which inevitably changes how readers interpret the data.

Beyond providing a neutral framing of the data and reproducible settings, a script is also token efficient: once it is generated, you can use it for every run without having to ask your agent to update the artifact or to create a new one from scratch.

## Conclusion

The code that made my Serverless and Cloud numbers look so good didn't raise any errors or look suspicious, which is what makes agent-written benchmarks risky: they can run cleanly, look great, and still carry more or less subtle flaws that make them measure the wrong thing, or produce inaccurate results. This is not inevitable, though: as I explained in this post, you can steer your agent toward rigor and reliability by knowing the system you're dealing with, controlling the data, designing experiments up front, and using deterministic reports instead of agent-generated artifacts. It might sound tedious and time-consuming at first, but I can assure you that each of these habits costs far less than re-running a benchmark you can no longer trust.

These remedies are not a panacea, and errors might still occur (_errare humanum est_, at the end of the day), but they put you in a position to understand what went wrong and correct it, which is what separates a benchmark you can trust from one that merely looks good. Happy benchmarking!
