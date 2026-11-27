import { defineChain } from "viem";
import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";

export const fuji = defineChain({
  id: Number(process.env.NEXT_PUBLIC_CHAIN_ID || 43113),
  name: "Avalanche Fuji",
  nativeCurrency: { name: "AVAX de prueba", symbol: "AVAX", decimals: 18 },
  rpcUrls: { default: { http: ["https://api.avax-test.network/ext/bc/C/rpc"] } },
  blockExplorers: { default: { name: "Snowtrace Testnet", url: "https://testnet.snowtrace.io" } },
  testnet: true,
});

export const wagmiConfig = createConfig({
  chains: [fuji],
  connectors: [injected()],
  transports: { [fuji.id]: http() },
  ssr: true,
});
