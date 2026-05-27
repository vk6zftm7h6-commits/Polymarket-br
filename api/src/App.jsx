import React, { useEffect, useState } from "react";

const MARKETS = [
  {
    slug: "brazil-presidential-election",
    title: "Eleição Presidencial",
    subtitle: "Quem vence?",
  },
  {
    slug: "brazil-presidential-election-first-round-2nd-place",
    title: "2º Lugar",
    subtitle: "Primeiro turno",
  },
  {
    slug:
      "will-the-workers-party-nominate-lula-for-president-of-brazil-by-august-15",
    title: "PT nomeia Lula?",
    subtitle: "Até agosto 2026",
  },
];

const COLORS = [
  "#00e5ff",
  "#ff4081",
  "#76ff03",
  "#ffab40",
  "#40c4ff",
];

async function fetchMarket(slug) {
  const response = await fetch(
    `/api/market?slug=${slug}`
  );

  if (!response.ok) {
    throw new Error("Erro");
  }

  const data = await response.json();

  if (!data?.length) {
    return null;
  }

  return data[0].markets[0];
}

export default function App() {
  const [markets, setMarkets] = useState({});
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const results = await Promise.all(
        MARKETS.map(async (market) => {
          try {
            const data = await fetchMarket(
              market.slug
            );

            return [market.slug, data];
          } catch {
            return [market.slug, null];
          }
        })
      );

      setMarkets(Object.fromEntries(results));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();

    const interval = setInterval(
      load,
      60000
    );

    return () =>
      clearInterval(interval);
  }, []);

  return (
    <div style={S.page}>
      <div style={S.header}>
        <div>
          <div style={S.title}>
            Polymarket BR
          </div>

          <div style={S.subtitle}>
            Odds em tempo real
          </div>
        </div>
      </div>

      {loading ? (
        <div style={S.loading}>
          Carregando...
        </div>
      ) : (
        <div style={S.list}>
          {MARKETS.map((market) => {
            const data =
              markets[market.slug];

            if (!data) {
              return (
                <div
                  key={market.slug}
                  style={S.card}
                >
                  <div style={S.marketTitle}>
                    {market.title}
                  </div>

                  <div style={S.error}>
                    Erro ao carregar
                  </div>
                </div>
              );
            }

            let outcomes = [];
            let prices = [];

            try {
              outcomes = JSON.parse(
                data.outcomes || "[]"
              );

              prices = JSON.parse(
                data.outcomePrices ||
                  "[]"
              );
            } catch {}

            const rows = outcomes
              .map((name, i) => ({
                name,
                price:
                  Number(prices[i]) ||
                  0,
                index: i,
              }))
              .sort(
                (a, b) =>
                  b.price - a.price
              );

            return (
              <div
                key={market.slug}
                style={S.card}
              >
                <div style={S.marketTitle}>
                  {market.title}
                </div>

                <div style={S.marketSub}>
                  {market.subtitle}
                </div>

                <div style={{ height: 16 }} />

                {rows.map((row) => {
                  const pct =
                    Math.round(
                      row.price * 100
                    );

                  const color =
                    COLORS[
                      row.index %
                        COLORS.length
                    ];

                  return (
                    <div
                      key={row.name}
                      style={{
                        marginBottom: 14,
                      }}
                    >
                      <div
                        style={
                          S.row
                        }
                      >
                        <div
                          style={{
                            ...S.name,
                            color,
                          }}
                        >
                          {row.name}
                        </div>

                        <div
                          style={{
                            ...S.price,
                            color,
                          }}
                        >
                          {pct}¢
                        </div>
                      </div>

                      <div
                        style={
                          S.barBg
                        }
                      >
                        <div
                          style={{
                            ...S.bar,
                            width: `${pct}%`,
                            background:
                              color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    background: "#060b18",
    color: "#fff",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, sans-serif",
    paddingBottom: 40,
  },

  header: {
    padding: "22px 18px",
    borderBottom:
      "1px solid #15203a",
  },

  title: {
    fontSize: 30,
    fontWeight: 800,
  },

  subtitle: {
    marginTop: 4,
    color: "#607090",
    fontSize: 13,
  },

  loading: {
    padding: 60,
    textAlign: "center",
    color: "#607090",
  },

  list: {
    padding: 18,
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },

  card: {
    background: "#0d1426",
    border: "1px solid #1c2948",
    borderRadius: 20,
    padding: 18,
  },

  marketTitle: {
    fontSize: 22,
    fontWeight: 700,
  },

  marketSub: {
    marginTop: 3,
    color: "#607090",
    fontSize: 13,
  },

  row: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: 5,
  },

  name: {
    fontWeight: 600,
    fontSize: 14,
    maxWidth: "70%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  price: {
    fontWeight: 800,
    fontSize: 15,
  },

  barBg: {
    height: 7,
    background: "#15203a",
    borderRadius: 999,
    overflow: "hidden",
  },

  bar: {
    height: "100%",
    borderRadius: 999,
  },

  error: {
    marginTop: 12,
    background: "#2a1220",
    border: "1px solid #4d1d35",
    color: "#ff7da7",
    padding: 12,
    borderRadius: 12,
  },
};
