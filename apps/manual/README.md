# Field Manual

A React operations knowledge base backed by eight passages from six fictional manuals. It shows how to make document retrieval inspectable, without pretending there is an LLM or live service behind it.

## Try it

- Choose **gateway offline** and inspect the recovery source.
- Choose **duplicate work record**, open **Why this matched**, then copy the revisioned citation.
- Filter by Equipment to see how the same query yields zero matches. Use the keyboard shortcut Ctrl/Cmd+K to return to search.

## Retrieval design

The app tokenizes ASCII terms case-insensitively and skips common English stopwords. Each unique term contributes 5 points when it matches a title or section heading, 3 in tags, and 1 in passage text. Multi-term queries earn 4 points for a literal phrase match and 2 when all terms are covered. Ties resolve by matched term count and then document ID and section. This is deterministic lexical retrieval, not semantic search. There are no outside requests, tracking, or employer materials.

Run `node --test apps/manual/retrieval.test.mjs` from the portfolio workspace.
