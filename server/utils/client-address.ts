import { BlockList, isIP } from 'node:net'

const internal = new BlockList()
for (const [network, prefix] of [['10.0.0.0', 8], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16]] as const) {
  internal.addSubnet(network, prefix, 'ipv4')
}
for (const [network, prefix] of [['::1', 128], ['fc00::', 7], ['fe80::', 10]] as const) internal.addSubnet(network, prefix, 'ipv6')

/** One spelling per address: an IPv4 visitor also arrives as `::ffff:203.0.113.7` on a dual-stack socket. */
function normalize(value: string | undefined): string | undefined {
  const address = value?.trim().replace(/^::ffff:(?=\d+\.)/iu, '').toLowerCase()
  return address && isIP(address) ? address : undefined
}

const isInternal = (address: string) => internal.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4')

export interface ClientAddress {
  /** The visitor's own address, or undefined when only the proxy's address is known. */
  address: string | undefined
  proxied: boolean
}

/**
 * Production runs behind the hosting provider's proxy, so the socket shows the
 * proxy for every visitor. X-Forwarded-For counts only when the connection comes from
 * such an internal proxy, and is read from the right: the proxy appends the
 * address it saw, while everything to its left may be invented by the visitor.
 */
export function resolveClientAddress(peer: string | undefined, forwardedFor: string | undefined): ClientAddress {
  const direct = normalize(peer)
  if (direct && !isInternal(direct)) return { address: direct, proxied: false }
  const chain = (forwardedFor ?? '').split(',').map(normalize).filter(address => address !== undefined).reverse()
  // Visitors on the campus network keep an internal address, so it is the fallback.
  return { address: chain.find(address => !isInternal(address)) ?? chain[0], proxied: true }
}
