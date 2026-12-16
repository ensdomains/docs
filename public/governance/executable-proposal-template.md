---
description: A short (1-2 sentence) description of the proposal.
---

# Proposal Title

| **Status**            | Pending                                      |
| --------------------- | -------------------------------------------- |
| **Discussion Thread** | [Discuss](https://discuss.ens.domains/t/...) |
| **Votes**             | Pending                                      |

## Abstract

<!--
  Abstract is a multi-sentence (short paragraph) summary.
  This should be a very terse and human-readable version of the specification section. Someone should be able to read only the abstract
  to get the gist of what this proposal does.
-->

## Motivation

<!--
  The motivation explains why this proposal is needed: the problem it solves, or the opportunity it takes advantage of.
-->

## Specification

<!--
  The specification should describe the proposal in detail. The specification should be detailed enough to cover all the details of the proposal.
-->

## Transactions

<!--
  The transactions section describes all the calls that should be encoded in the onchain version of this proposal. List one block per call, each preceded by a short line describing what it does, using the format below as a starting point.
-->

Transfer 100k USDC to Metagov

```
Target: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 (USDC token)

Value: 0 ETH

Function: transfer(address to, uint256 value)

Arguments:
- 0x91c32893216dE3eA0a55ABb9851f581d4503d39b (Metagov Safe)
- 100000000000 (100k USDC)
```
