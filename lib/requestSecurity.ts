export function clientRateKey(request: Request, fallback = 'anonymous') {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  const ua = request.headers.get('user-agent')?.slice(0, 80) ?? '';
  return `${forwarded || realIp || fallback}:${ua}`;
}
