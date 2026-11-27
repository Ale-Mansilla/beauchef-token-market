import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("BeauchefExchangeModule", (m) => {
  const exchange = m.contract("BeauchefExchange");
  return { exchange };
});
