interface MarketDataPoint {
  time: number;
  value: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
}

// 영숫자, 하이픈, 밑줄만 허용 (경로 주입 차단)
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,50}$/;
const VALID_RANGES = ["1d", "1w", "1m", "3m", "1y"];

export async function getMarketPrice(
  ticker: string,
  range: string
): Promise<MarketDataPoint[]> {
  if (!VALID_RANGES.includes(range)) {
    return [];
  }

  if (ticker.startsWith("crypto:")) {
    const coinId = ticker.replace("crypto:", "");
    if (!SAFE_ID_PATTERN.test(coinId)) return [];
    return fetchCoinGecko(coinId, range);
  }

  if (!SAFE_ID_PATTERN.test(ticker)) return [];
  return fetchYahooFinance(ticker, range);
}

async function fetchCoinGecko(
  coinId: string,
  range: string
): Promise<MarketDataPoint[]> {
  const days =
    { "1d": 1, "1w": 7, "1m": 30, "3m": 90, "1y": 365 }[range] ?? 30;

  const apiKey = process.env.COINGECKO_API_KEY;
  const headers: Record<string, string> = {};
  if (apiKey) {
    headers["x-cg-demo-api-key"] = apiKey;
  }

  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(coinId)}/market_chart?vs_currency=usd&days=${days}`,
    { headers, next: { revalidate: 300 } }
  );

  if (!res.ok) return [];

  const json = await res.json();
  return (json.prices ?? []).map(([timestamp, price]: [number, number]) => ({
    time: Math.floor(timestamp / 1000),
    value: price,
  }));
}

async function fetchYahooFinance(
  ticker: string,
  range: string
): Promise<MarketDataPoint[]> {
  const interval =
    range === "1d" ? "5m" : range === "1w" ? "1h" : "1d";

  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      ticker
    )}?range=${range}&interval=${interval}`,
    { next: { revalidate: 300 } }
  );

  if (!res.ok) return [];

  const json = await res.json();
  const result = json.chart?.result?.[0];
  if (!result?.timestamp) return [];

  const timestamps = result.timestamp;
  const quotes = result.indicators?.quote?.[0];
  if (!quotes) return [];

  return timestamps
    .map((t: number, i: number) => ({
      time: t,
      open: quotes.open?.[i],
      high: quotes.high?.[i],
      low: quotes.low?.[i],
      close: quotes.close?.[i],
      value: quotes.close?.[i],
    }))
    .filter((d: MarketDataPoint) => d.value != null);
}
