import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";
import { parseEther } from "viem";

describe("BeauchefExchange", async function () {
  const { viem } = await network.create();
  const publicClient = await viem.getPublicClient();
  const [seller, buyer] = await viem.getWalletClients();

  it("lets another student buy an offer with the exact AVAX price", async function () {
    const exchange = await viem.deployContract("BeauchefExchange");
    const price = parseEther("0.01");

    await exchange.write.createOffer([
      "Introducción al Álgebra",
      "Tutoría de repaso de matrices",
      price,
    ]);

    const sellerBalanceBefore = await publicClient.getBalance({ address: seller.account.address });
    const buyerBalanceBefore = await publicClient.getBalance({ address: buyer.account.address });

    await exchange.write.redeemOffer([1n], { account: buyer.account, value: price });

    const sellerBalanceAfter = await publicClient.getBalance({ address: seller.account.address });
    const buyerBalanceAfter = await publicClient.getBalance({ address: buyer.account.address });
    const offer = await exchange.read.offers([1n]);

    assert.equal(sellerBalanceAfter - sellerBalanceBefore, price);
    assert.ok(buyerBalanceBefore - buyerBalanceAfter >= price);
    assert.equal(offer[4], true);
  });

  it("rejects a payment that does not match the listed price", async function () {
    const exchange = await viem.deployContract("BeauchefExchange");
    const price = parseEther("0.01");

    await exchange.write.createOffer(["Álgebra Lineal", "Apuntes PDF", price]);

    await assert.rejects(
      exchange.write.redeemOffer([1n], {
        account: buyer.account,
        value: parseEther("0.009"),
      }),
    );
  });

  it("rejects a second purchase of an already redeemed offer", async function () {
    const exchange = await viem.deployContract("BeauchefExchange");
    const price = parseEther("0.01");

    await exchange.write.createOffer(["Cálculo Diferencial e Integral", "Tutoría", price]);
    await exchange.write.redeemOffer([1n], { account: buyer.account, value: price });

    await assert.rejects(
      exchange.write.redeemOffer([1n], { account: seller.account, value: price }),
    );
  });
});
