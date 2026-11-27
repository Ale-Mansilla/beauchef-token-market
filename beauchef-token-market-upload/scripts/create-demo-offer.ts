import { network } from "hardhat";
import { parseEther } from "viem";

const contractAddress = "0x9D0de22186aF3aC49f14930352605AAe8DeE275C";
const { viem } = await network.create({ network: "fuji" });
const [wallet] = await viem.getWalletClients();
const publicClient = await viem.getPublicClient();
const exchange = await viem.getContractAt("BeauchefExchange", contractAddress);

const hash = await exchange.write.createOffer([
  "Introducción al Álgebra",
  "Oferta de demostración: tutoría de repaso",
  parseEther("0.01"),
]);

console.log("Transaction hash:", hash);
await publicClient.waitForTransactionReceipt({ hash });
console.log("Offer created by:", wallet.account.address);
console.log("Offer ID: 1");
console.log(`Snowtrace: https://testnet.snowtrace.io/tx/${hash}`);
