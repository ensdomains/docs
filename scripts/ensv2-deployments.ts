import fs from 'fs/promises'
import path from 'path'
import { Hex } from 'viem'

// ENSv2 deployment addresses, sourced from the auto-generated addresses files
// in contracts-v2 (`bun run docs:addresses` output).
//
// Each chain is pinned to a commit so the build cannot break if a branch
// moves. To pick up a new deployment set, bump that chain's SHA to a commit
// whose `contracts/docs/addresses/<slug>.md` and
// `contracts/deployments/<slug>/` describe the same deployment. Contracts
// deployed one at a time after the migration live in
// `contracts/deployments/<slug>-adhoc/` and supersede the migration artifact.
// The generated cache is refreshed automatically when a chain's pin changes.
type Chain = {
  name: string
  slug: string
  commit: string
  // Display a row of the addresses file under another name.
  rename?: Record<string, string>
  // Extra rows whose address is read from the artifact of the migration
  // deployment (`contracts/deployments/<slug>/<name>.json`), for contracts
  // that a newer ad hoc deployment did not replace.
  fromMigrationArtifact?: readonly string[]
}

const CHAINS = [
  {
    name: 'Mainnet',
    slug: 'mainnet',
    // head of contracts-v2 PR #508 (Deploy `VerifiableFactory`), based on
    // post-audit-2. Deployment manifest dated 2026-10-26, plus the ad hoc
    // deployments up to VerifiableFactory on 2026-11-19. Temporary pin on an
    // open PR: move it to the next contracts-v2 release that carries all of
    // the current addresses.
    commit: '241fa261ebece028d908610f7c1a306efa947a89',
    // Temporary: mainnet runs two VerifiableFactory deployments. The addresses
    // file lists only the newest one, which so far deploys UserRegistry
    // proxies only (ensjs `ensUserRegistryFactory`). The factory of the
    // migration deployment still deploys and verifies everything else (ensjs
    // `ensVerifiableFactory`). Show both under the ensjs names, and drop this
    // once a single factory is in use again.
    rename: { VerifiableFactory: 'UserRegistryFactory' },
    fromMigrationArtifact: ['VerifiableFactory'],
  },
  {
    name: 'Sepolia',
    slug: 'sepolia',
    // contracts-v2 PR #500 on post-audit-2. Deployment of 2026-10-01, plus the
    // ad hoc UserRegistryImpl of 2026-11-11.
    commit: '5026725d2a927f84de3a3a34b5bfe6cb92ae7cbb',
  },
] as const satisfies readonly Chain[]

type ENSv2Deployment = {
  name: string
  address?: Hex
  sourceUrl?: string
  abiUrl?: string
}

export type ENSv2DeploymentsByChain = {
  name: string // Sepolia, etc.
  slug: string // sepolia, etc.
  sourceCommit: string
  contracts: ENSv2Deployment[]
}

// Source links for contracts whose implementation is NOT a plain in-repo file
// (e.g. it lives in a git submodule, which has no blob URL at our pin). All
// other source links are derived from the deployment artifact's
// `metadata.settings.compilationTarget`.
const SOURCE_URL_OVERRIDES: Record<string, string> = {
  VerifiableFactory:
    'https://github.com/ensdomains/verifiable-factory/blob/main/src/VerifiableFactory.sol',
  UserRegistryFactory:
    'https://github.com/ensdomains/verifiable-factory/blob/main/src/VerifiableFactory.sol',
}

// Derive the source blob URL from an artifact's compilation target, e.g.
// "project/src/hca/StandaloneSingleOwnerHCA.sol" -> contracts/src/... at the
// pinned commit. Submodule paths (project/lib/...) have no blob URL; skip.
function sourceUrlFromArtifact(
  artifact: {
    metadata?: string | { settings?: { compilationTarget?: Record<string, string> } }
  },
  contractsBlob: string
): string | undefined {
  let metadata = artifact.metadata
  if (typeof metadata === 'string') {
    try {
      metadata = JSON.parse(metadata)
    } catch {
      return undefined
    }
  }
  const target = (metadata as { settings?: { compilationTarget?: Record<string, string> } })
    ?.settings?.compilationTarget
  const sourcePath = target ? Object.keys(target)[0] : undefined
  if (!sourcePath?.startsWith('project/') || sourcePath.startsWith('project/lib/'))
    return undefined
  return `${contractsBlob}/${sourcePath.slice('project/'.length)}`
}

// Parse `| Name | [0x...](explorer link) |` rows from the addresses markdown.
function parseAddressesMd(source: string, slug: string): Map<string, Hex> {
  const rows = new Map<string, Hex>()
  const entry = /^\|\s*([A-Za-z0-9]+)\s*\|\s*\[(0x[0-9a-fA-F]{40})\]/gm
  for (const match of source.matchAll(entry)) {
    rows.set(match[1], match[2] as Hex)
  }
  if (rows.size === 0)
    throw new Error(
      `ensv2-deployments: no address rows parsed from ${slug}.md, format changed?`
    )
  return rows
}

async function fetchChain(chain: Chain): Promise<ENSv2DeploymentsByChain> {
  const base = `https://raw.githubusercontent.com/ensdomains/contracts-v2/${chain.commit}`
  const blobBase = `https://github.com/ensdomains/contracts-v2/blob/${chain.commit}`
  const addressesMdRaw = `${base}/contracts/docs/addresses/${chain.slug}.md`
  // Artifact directories, newest first: single-contract (ad hoc) deployments
  // supersede the artifacts of the migration deployment.
  const artifactDirs = [`${chain.slug}-adhoc`, chain.slug].map((dir) => ({
    raw: `${base}/contracts/deployments/${dir}`,
    blob: `${blobBase}/contracts/deployments/${dir}`,
  }))
  const contractsBlob = `${blobBase}/contracts`

  const source = await fetch(addressesMdRaw).then((res) => {
    if (!res.ok)
      throw new Error(`ensv2-deployments: fetch failed for ${chain.slug} (${res.status})`)
    return res.text()
  })
  const rows = parseAddressesMd(source, chain.slug)

  const contracts: ENSv2Deployment[] = await Promise.all(
    [...rows.entries()].map(async ([name, address]) => {
      const displayName = chain.rename?.[name] ?? name
      const contract: ENSv2Deployment = {
        name: displayName,
        address,
        sourceUrl: SOURCE_URL_OVERRIDES[displayName],
      }
      // Guard: an artifact for this contract must carry the same address as
      // the addresses file. If artifacts exist but none match, the two
      // describe different deployment sets and the pin needs attention.
      const found: string[] = []
      for (const dir of artifactDirs) {
        const res = await fetch(`${dir.raw}/${name}.json`)
        if (!res.ok) continue
        const artifact = (await res.json()) as {
          address?: string
          metadata?: string
        }
        if (
          artifact.address &&
          artifact.address.toLowerCase() !== address.toLowerCase()
        ) {
          found.push(artifact.address)
          continue
        }
        contract.abiUrl = `${dir.blob}/${name}.json`
        contract.sourceUrl ??= sourceUrlFromArtifact(artifact, contractsBlob)
        return contract
      }
      if (found.length > 0)
        throw new Error(
          `ensv2-deployments: address mismatch for ${chain.slug}/${name}: addresses file ${address} vs artifacts ${found.join(', ')}`
        )
      console.warn(
        `ensv2-deployments: no artifact for ${chain.slug}/${name}, skipping ABI link`
      )
      return contract
    })
  )

  const migrationDir = artifactDirs[artifactDirs.length - 1]
  for (const name of chain.fromMigrationArtifact ?? []) {
    const res = await fetch(`${migrationDir.raw}/${name}.json`)
    if (!res.ok)
      throw new Error(
        `ensv2-deployments: no migration artifact for ${chain.slug}/${name} (${res.status})`
      )
    const artifact = (await res.json()) as { address?: Hex; metadata?: string }
    if (!artifact.address)
      throw new Error(
        `ensv2-deployments: migration artifact for ${chain.slug}/${name} has no address`
      )
    contracts.push({
      name,
      address: artifact.address,
      sourceUrl:
        SOURCE_URL_OVERRIDES[name] ?? sourceUrlFromArtifact(artifact, contractsBlob),
      abiUrl: `${migrationDir.blob}/${name}.json`,
    })
  }
  contracts.sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase())
  )

  return {
    name: chain.name,
    slug: chain.slug,
    sourceCommit: chain.commit,
    contracts,
  }
}

// Generate a JSON file with ENSv2 contract deployment info from contracts-v2.
// Reuse the generated file only while its source commits match the pins.
export async function ensv2Deployments() {
  const outFile = path.join(
    __dirname,
    '..',
    'src/data/generated/ensv2-deployments.json'
  )

  const cached = await fs
    .readFile(outFile, 'utf8')
    .then((source) => JSON.parse(source) as ENSv2DeploymentsByChain[])
    .catch(() => undefined)
  if (
    Array.isArray(cached) &&
    cached.length === CHAINS.length &&
    CHAINS.every((chain) =>
      cached.some(
        (entry) => entry.slug === chain.slug && entry.sourceCommit === chain.commit
      )
    )
  ) {
    return
  }

  console.log('Fetching ENSv2 deployments (contracts-v2)')

  const result: ENSv2DeploymentsByChain[] = []
  for (const chain of CHAINS) {
    result.push(await fetchChain(chain))
  }

  await fs.writeFile(outFile, JSON.stringify(result, null, 2))
}
