import { createHash } from 'node:crypto'
import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import { createEvent } from 'h3'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }))
vi.mock('../../server/utils/supabase', () => ({ getServiceDatabase: () => ({ rpc: mocks.rpc }) }))

import { resolveClientAddress } from '../../server/utils/client-address'
import { enforceAddressRateLimit } from '../../server/utils/rate-limit'

const NGINX = '::ffff:127.0.0.1'

describe('visitor address', () => {
  it('separates visitors that arrive through the same local proxy', () => {
    expect(resolveClientAddress(NGINX, '203.0.113.7')).toEqual({ address: '203.0.113.7', proxied: true })
    expect(resolveClientAddress(NGINX, '198.51.100.4')).toEqual({ address: '198.51.100.4', proxied: true })
    expect(resolveClientAddress('::1', '2001:DB8::5')).toEqual({ address: '2001:db8::5', proxied: true })
  })
  it('ignores addresses a visitor puts in front of the one the proxy appended', () => {
    expect(resolveClientAddress(NGINX, '1.1.1.1, 8.8.8.8, 203.0.113.7').address).toBe('203.0.113.7')
    expect(resolveClientAddress(NGINX, '1.1.1.1, 203.0.113.7, 10.0.0.2').address).toBe('203.0.113.7')
  })
  it('ignores the header entirely when the visitor connects directly', () => {
    expect(resolveClientAddress('203.0.113.7', '1.1.1.1')).toEqual({ address: '203.0.113.7', proxied: false })
    expect(resolveClientAddress('::ffff:203.0.113.7', '1.1.1.1')).toEqual({ address: '203.0.113.7', proxied: false })
  })
  it('keeps campus visitors apart when only internal addresses are known', () => {
    expect(resolveClientAddress(NGINX, '10.86.1.20').address).toBe('10.86.1.20')
  })
  it.each([undefined, '', 'unknown', 'not-an-address, <script>'])('reports no visitor address for %s', (header) => {
    expect(resolveClientAddress(NGINX, header)).toEqual({ address: undefined, proxied: true })
  })
})

describe('address rate limit', () => {
  const key = (value: string) => createHash('sha256').update(value).digest('hex')
  function eventFrom(peer: string, forwardedFor?: string) {
    const socket = new Socket()
    Object.defineProperty(socket, 'remoteAddress', { value: peer })
    const request = new IncomingMessage(socket)
    if (forwardedFor) request.headers['x-forwarded-for'] = forwardedFor
    return createEvent(request, new ServerResponse(request))
  }
  const allow = { data: [{ allowed: true, remaining: 5, retry_after_seconds: 0 }], error: null }
  const keys = () => mocks.rpc.mock.calls.map(([, input]) => [input.p_key, input.p_limit])
  beforeEach(() => { mocks.rpc.mockReset().mockResolvedValue(allow) })

  it('counts the visitor and a higher ceiling for the whole site behind a proxy', async () => {
    await enforceAddressRateLimit(eventFrom(NGINX, '203.0.113.7'), 'auth:login', 30, 900)
    expect(keys()).toEqual([[key('auth:login:ip:203.0.113.7'), 30], [key('auth:login:site:all'), 300]])
  })
  it('never applies one visitor\'s limit to everyone when the address is unknown', async () => {
    await enforceAddressRateLimit(eventFrom(NGINX), 'auth:login', 30, 900)
    expect(keys()).toEqual([[key('auth:login:site:all'), 300]])
  })
  it('does not let a blocked visitor use up the ceiling of the site', async () => {
    mocks.rpc.mockResolvedValue({ data: [{ allowed: false, remaining: 0, retry_after_seconds: 60 }], error: null })
    await expect(enforceAddressRateLimit(eventFrom(NGINX, '203.0.113.7'), 'auth:login', 30, 900)).rejects.toMatchObject({ statusCode: 429 })
    expect(mocks.rpc).toHaveBeenCalledTimes(1)
  })
})
