import { AnchorHTMLAttributes } from 'react'

import { ENSv2DeploymentsByChain } from '../../../scripts/ensv2-deployments'
import deploymentsJson from '../../data/generated/ensv2-deployments.json' with { type: 'any' }

const deploymentsByChain = deploymentsJson as ENSv2DeploymentsByChain[]

export function ENSv2Deployments({
  chain,
}: {
  chain: ENSv2DeploymentsByChain['slug']
}) {
  return deploymentsByChain
    ?.filter((c) => c.slug === chain)
    .map((chain) => (
      <div data-v-table-wrapper key={chain.slug}>
        <table data-v>
          <thead>
            <tr>
              <th>Contract</th>
              <th>Address</th>
            </tr>
          </thead>
          <tbody>
            {chain.contracts.map((contract) => (
              <tr key={contract.name}>
                <td>
                  <span>{contract.name}</span>
                  {(contract.abiUrl || contract.sourceUrl) && (
                    <div className="flex gap-2 text-xs">
                      {contract.abiUrl && (
                        <VocsExternalLink href={contract.abiUrl}>
                          ABI
                        </VocsExternalLink>
                      )}
                      {contract.sourceUrl && (
                        <VocsExternalLink href={contract.sourceUrl}>
                          Source
                        </VocsExternalLink>
                      )}
                    </div>
                  )}
                </td>
                <td className="font-mono">{contract.address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ))
}

function VocsExternalLink({
  href,
  children,
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a data-v data-v-link href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
