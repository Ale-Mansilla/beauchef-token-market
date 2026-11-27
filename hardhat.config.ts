import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { configVariable, defineConfig } from "hardhat/config";

export default defineConfig({
  plugins: [hardhatToolboxViemPlugin],
  solidity: {
    version: "0.8.39",
    path: "./node_modules/solc/soljson.js",
  },
  networks: {
    fuji: {
      type: "http",
      chainType: "l1",
      chainId: 43113,
      url: "https://api.avax-test.network/ext/bc/C/rpc",
      accounts: [configVariable("FUJI_PRIVATE_KEY")],
    },
  },
});
