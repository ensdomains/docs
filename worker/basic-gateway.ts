// Example CCIP-Read gateway referenced in /resolvers/ccip-read
import { CcipReadRouter } from '@ensdomains/ccip-read-router'
import { encodeAbiParameters } from 'viem'

const router = CcipReadRouter()

router.add({
  type: 'function addr(bytes32 node) external view returns (address)',
  handle: ([_node]) => {
    // Always return the same address (registry.ens.eth). Hex strings are
    // passed through as the ABI-encoded return value.
    return encodeAbiParameters(
      [{ type: 'address' }],
      ['0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e']
    )
  },
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function basicGateway(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  const body = (await request.json()) as Parameters<typeof router.call>[0]
  const { body: ccipReadRes, status } = await router.call(body)
  return Response.json(ccipReadRes, { status, headers: corsHeaders })
}
