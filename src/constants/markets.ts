export const MARKETS = {
  kr_stock: {
    label: "한국 주식",
    emoji: "🇰🇷",
    assets: [
      { name: "KOSPI", ticker: "^KS11" },
      { name: "KOSDAQ", ticker: "^KQ11" },
      { name: "삼성전자", ticker: "005930.KS" },
      { name: "SK하이닉스", ticker: "000660.KS" },
      { name: "현대자동차", ticker: "005380.KS" },
    ],
  },
  us_stock: {
    label: "미국 주식",
    emoji: "🇺🇸",
    assets: [
      { name: "S&P 500", ticker: "^GSPC" },
      { name: "NASDAQ", ticker: "^IXIC" },
      { name: "다우존스", ticker: "^DJI" },
      { name: "테슬라", ticker: "TSLA" },
      { name: "엔비디아", ticker: "NVDA" },
      { name: "애플", ticker: "AAPL" },
    ],
  },
  crypto: {
    label: "암호화폐",
    emoji: "₿",
    assets: [
      { name: "비트코인", ticker: "BTC", coinGeckoId: "bitcoin" },
      { name: "이더리움", ticker: "ETH", coinGeckoId: "ethereum" },
      { name: "리플", ticker: "XRP", coinGeckoId: "ripple" },
      { name: "솔라나", ticker: "SOL", coinGeckoId: "solana" },
    ],
  },
} as const;

export const MARKET_LABELS: Record<string, string> = {
  kr_stock: "한국 주식",
  us_stock: "미국 주식",
  crypto: "암호화폐",
};

export const SIGNAL_LABELS: Record<string, string> = {
  bullish: "강세 (매수)",
  bearish: "약세 (매도)",
};

export const PERIOD_LABELS: Record<string, string> = {
  "1d": "1일 후",
  "3d": "3일 후",
  "1w": "1주 후",
  "2w": "2주 후",
  "1m": "1개월 후",
};
