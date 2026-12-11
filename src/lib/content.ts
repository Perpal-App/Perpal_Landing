/** Landing-page copy describes the mainnet app. Lesson previews are labeled separately. */
export const site = {
  name: "Perpal",
  tagline: "Learn. Save. Trade. On Solana.",
  description:
    "Perpal is a self-custody finance app for Android and Solana Seeker. Research tokens, set price alerts, swap assets, trade perpetuals, and track your wallet in one place.",
  url: "https://www.perpal.xyz",
  repo: "https://github.com/Perpal-App/Perpal_App",
} as const;

export const status = {
  host: "status.perpal.xyz",
  url: "https://status.perpal.xyz/",
  chip: "Live on Solana mainnet",
  build: "Built for Solana Seeker",
} as const;

export const hero = {
  headline: ["Learn. Save. Trade.", "On Solana."],
  lede: [
    "Find tokens, follow the markets, and manage your wallet.",
    "Swap assets and trade perps from one app.",
  ],
} as const;

export const cta = {
  label: "Join Waitlist",
  href: "#access",
} as const;

export const waitlist = {
  label: "Email address",
  placeholder: "Email",
  submit: "Join",
  checking: "Checking registration",
  success: "You're in",
  alreadyRegistered: "Already joined",
  count: (total: number) => ({
    lead: `${total.toLocaleString("en-US")} ${total === 1 ? "person" : "people"}`,
    tail: total === 1 ? "has joined" : "have joined",
  }),
  empty: "Enter your email address.",
  invalid: "Enter a valid email address.",
  retry: "Try again in",
  unavailable: "Could not join. Please try again.",
} as const;

export const about = {
  title: "Why Perpal?",
  body: [
    "Get the context you need before deciding what to do. Browse market news, economic events, and token profiles with price history and liquidity in one place.",
    "Follow prices with alerts, review a swap or trade before approving it, and see what moved your balance in a weekly digest.",
  ],
  scope: {
    what: "Trade perpetuals on Phoenix",
    where: "and swap Solana tokens through Jupiter.",
  },
} as const;

export const product = {
  app: {
    title: "Your wallet and markets",
    body: "Track wallet assets and trading positions, check live markets, and get a weekly breakdown of how your balances changed.",
    alt: "Perpal home screen with a balance overview, market prices, a sentiment gauge, and market news.",
  },
  lessons: {
    title: "Research before you trade",
    body: "Search by name, ticker, or mint. Open a social-style token profile with a chart, bio, and links, plus CoinGecko and GeckoTerminal data on price, liquidity, and holders.",
    topics: [
      "Token profiles",
      "Live perp markets",
      "Price alerts",
      "Market news",
      "Jupiter swaps",
      "Portfolio digest",
      "Economic events",
      "Lesson previews",
    ],
  },
} as const;

export const how = {
  trade: {
    title: "One trade, end to end",
    lede: "Move USDC into your trading account, then review your size, leverage, and risk before approving a Phoenix order.",
    steps: [
      "Fund your account",
      "Pick a market",
      "Review & confirm",
      "Manage your position",
    ],
    shotAlt: "Perpal order screen showing a BTC price chart and controls for long and short positions.",
  },
  lesson: {
    title: "Read the chart, take a side",
    body: "Try this sample chart. Perpal previews upcoming beginner lessons on perps, leverage, and trade protection.",
    panel: {
      kind: "Perpetual",
      prompt: "Long or short from here?",
      long: "Long",
      short: "Short",
      high: "High",
      low: "Low",
      right: "Right.",
      wrong: "Not this time.",
      rose: "It closed higher, by",
      fell: "It closed lower, by",
      hidden: "The last quarter of the chart is hidden until you take a side.",
      question: "Question",
      exp: "pts",
      xp: [50, 100, 150],
      states: {
        right: "correct",
        wrong: "missed",
        waiting: "not answered yet",
      },
      reactions: [
        "Try again and look for where the trend changes.",
        "One right. Look for the next shift.",
        "Two right. One more to get the set.",
        "You got all three.",
      ],
      calls: "calls right",
      earned: "points earned",
      again: "Play again",
    },
  },
} as const;

export const faq = {
  title: "Frequently asked questions",
  items: [
    {
      question: "What can I trade?",
      answer:
        "Trade supported perpetual markets on Phoenix and swap supported Solana tokens through Jupiter. Perpetuals use leverage and can be liquidated if the market moves against you.",
    },
    {
      question: "Can I use Perpal as a beginner?",
      answer:
        "Start by browsing markets, reading token profiles, and setting price alerts. Perpal currently previews its beginner lessons on perps, leverage, and trade protection.",
    },
    {
      question: "Where does the market data come from?",
      answer:
        "CoinGecko and GeckoTerminal power token research and historical prices. Phoenix supplies perps market data, and Jupiter supplies executable swap quotes.",
    },
    {
      question: "What is in the weekly digest?",
      answer:
        "See holdings, funds in and out, completed swaps and perps, realized perps results, and the assets or costs that moved your balance most.",
    },
    {
      question: "Which devices are supported?",
      answer:
        "Perpal is built for Android and Solana Mobile Seeker. Its backend runs on Solana mainnet. Join the waitlist for availability updates.",
    },
    {
      question: "Who controls my funds?",
      answer:
        "Perpal is self-custody. Your main wallet holds your assets, and your Phoenix trading account holds the USDC you move there for collateral.",
    },
  ],
} as const;

export const access = {
  title: "Get Perpal updates",
  android: {
    verb: "Built for",
    platform: "Android",
  },
  ios: {
    verb: "Not yet on",
    platform: "iOS",
  },
  mockAlt: "Perpal markets screen listing perpetuals, prices, and trading volumes.",
} as const;

export const privacy = {
  title: "Your wallet, your call",
  body: "Keep control of your funds and review what each swap, send, or trade will do before you approve it.",
} as const;

export const quote = {
  lines: [
    "Start by understanding the market,",
    "see what a trade would do,",
    "then decide whether to make it",
  ],
} as const;

export const footer = {
  email: {
    title: "Contact us",
    label: "perpal.app@gmail.com",
    href: "mailto:perpal.app@gmail.com",
  },
  x: {
    label: "Perpal on X",
    href: "https://x.com/PerpalApp",
  },
  status: {
    label: "System status",
    href: status.url,
  },
  notice: (year: number) => `© ${year} Perpal. All rights reserved.`,
} as const;
