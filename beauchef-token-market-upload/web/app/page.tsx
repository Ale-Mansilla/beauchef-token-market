"use client";

import { useMemo, useState } from "react";
import { formatEther, isAddress, parseEther, type Address } from "viem";
import {
  useAccount,
  useBalance,
  useChainId,
  useConnect,
  useDisconnect,
  useReadContract,
  useReadContracts,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { exchangeAbi } from "@/lib/contract";
import { fuji } from "@/lib/wagmi";

const rawAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
const contractAddress = rawAddress && isAddress(rawAddress) ? rawAddress as Address : undefined;
const courses = [
  "Introducción al Álgebra",
  "Introducción al Cálculo",
  "Álgebra Lineal",
  "Cálculo Diferencial e Integral",
];

type Offer = {
  id: bigint;
  seller: Address;
  course: string;
  description: string;
  priceWei: bigint;
  redeemed: boolean;
};

export default function Home() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending: isConnecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching, error: switchError } = useSwitchChain();
  const { data: balance } = useBalance({ address, chainId: fuji.id, query: { enabled: Boolean(address) } });
  const [course, setCourse] = useState(courses[0]);
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0.01");
  const [formError, setFormError] = useState("");

  const nextOffer = useReadContract({
    address: contractAddress,
    abi: exchangeAbi,
    functionName: "nextOfferId",
    query: { enabled: Boolean(contractAddress) },
  });
  const ids = useMemo(() => {
    const count = Number(nextOffer.data ?? 1n) - 1;
    const first = Math.max(1, count - 19);
    return Array.from({ length: Math.max(0, count - first + 1) }, (_, index) => BigInt(first + index));
  }, [nextOffer.data]);
  const offersQuery = useReadContracts({
    contracts: ids.map((id) => ({
      address: contractAddress!,
      abi: exchangeAbi,
      functionName: "offers",
      args: [id],
    })),
    query: { enabled: Boolean(contractAddress) && ids.length > 0 },
  });
  const { data: hash, writeContract, isPending: isWriting, error: writeError } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });

  const offers: Offer[] = (offersQuery.data ?? []).flatMap((item, index) => {
    if (item.status !== "success") return [];
    const [seller, offerCourse, offerDescription, priceWei, redeemed] = item.result as unknown as readonly [Address, string, string, bigint, boolean];
    if (seller === "0x0000000000000000000000000000000000000000") return [];
    return [{ id: ids[index], seller, course: offerCourse, description: offerDescription, priceWei, redeemed }];
  }).reverse();

  const onCreateOffer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    if (!contractAddress) {
      setFormError("Falta configurar NEXT_PUBLIC_CONTRACT_ADDRESS en web/.env.local.");
      return;
    }
    if (!description.trim()) {
      setFormError("Escribe qué material o tutoría estás ofreciendo.");
      return;
    }
    try {
      const priceWei = parseEther(price);
      if (priceWei <= 0n) throw new Error("El precio debe ser mayor que cero.");
      writeContract({ address: contractAddress, abi: exchangeAbi, functionName: "createOffer", args: [course, description.trim(), priceWei] });
    } catch {
      setFormError("Escribe un precio válido en AVAX, por ejemplo 0.01.");
    }
  };

  const onRedeem = (offer: Offer) => {
    if (!contractAddress) return;
    writeContract({ address: contractAddress, abi: exchangeAbi, functionName: "redeemOffer", args: [offer.id], value: offer.priceWei });
  };

  const wrongNetwork = isConnected && chainId !== fuji.id;
  const transactionUrl = hash ? `https://testnet.snowtrace.io/tx/${hash}` : undefined;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Intercambio Beauchef, inicio">
          <span className="brand-mark">B</span><span>INTERCAMBIO <b>BEAUCHEF</b></span>
        </a>
        <div className="top-actions">
          <span className="network-pill"><i /> Fuji · Testnet</span>
          {isConnected ? (
            <button className="wallet-button connected" onClick={() => disconnect()} title="Desconectar wallet">
              {address?.slice(0, 6)}…{address?.slice(-4)} <span className="disconnect-label">· desconectar</span>
            </button>
          ) : (
            <button className="wallet-button" onClick={() => connectors[0] && connect({ connector: connectors[0] })} disabled={isConnecting}>
              {isConnecting ? "Conectando…" : "Conectar wallet"}
            </button>
          )}
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <p className="eyebrow">PLAN COMÚN · FCFM · UNIVERSIDAD DE CHILE</p>
          <h1>Lo que sabes<br /><span>mueve a Beauchef.</span></h1>
          <p className="hero-description">Comparte apuntes y tutorías con otros estudiantes. Paga con AVAX de prueba en Fuji y deja el intercambio registrado en blockchain.</p>
          <a className="text-link" href="#ofertas">Explorar ofertas <span>↓</span></a>
        </div>
        <div className="hero-card">
          <div className="card-topline"><span>CRÉDITO DE PRUEBA</span><span className="sparkle">✳</span></div>
          <strong>AVAX</strong>
          <p>Sin valor real · Red Fuji</p>
          <div className="hero-card-rule" />
          <div className="card-foot"><span>Tu apoyo también vuelve</span><span>↗</span></div>
        </div>
      </section>

      {wrongNetwork && <div className="notice"><span>Tu wallet está en otra red.</span><button onClick={() => switchChain({ chainId: fuji.id })} disabled={isSwitching}>{isSwitching ? "Cambiando…" : "Cambiar a Fuji"}</button></div>}
      {connectError && <p className="inline-error">{connectError.message}</p>}
      {switchError && <p className="inline-error">{switchError.message}</p>}

      <section className="market-layout" id="ofertas">
        <div className="market-main">
          <div className="section-heading">
            <div><p className="eyebrow">APRENDEMOS ENTRE PARES</p><h2>Ofertas de la comunidad</h2></div>
            <div className="heading-actions"><button className="refresh-button" onClick={() => { void nextOffer.refetch(); void offersQuery.refetch(); }}>Actualizar ↻</button><span className="count-badge">{offers.length} {offers.length === 1 ? "oferta" : "ofertas"}</span></div>
          </div>

          {!contractAddress && <div className="empty-state">Configura la dirección del contrato en `web/.env.local` para cargar las ofertas.</div>}
          {offersQuery.isLoading && <div className="empty-state">Consultando Fuji…</div>}
          {offersQuery.error && <div className="empty-state">No pudimos leer las ofertas. Revisa tu conexión e inténtalo de nuevo.</div>}
          {!offersQuery.isLoading && !offersQuery.error && offers.length === 0 && contractAddress && <div className="empty-state">Todavía no hay ofertas. Puedes publicar la primera desde el formulario.</div>}

          <div className="offer-list">
            {offers.map((offer) => {
              const ownOffer = address?.toLowerCase() === offer.seller.toLowerCase();
              const canRedeem = isConnected && !wrongNetwork && !ownOffer && !offer.redeemed && Boolean(balance && balance.value >= offer.priceWei);
              return (
                <article className={`offer-card ${offer.redeemed ? "is-redeemed" : ""}`} key={offer.id.toString()}>
                  <div className="offer-meta"><span className="course-tag">{offer.course}</span><span className={`offer-status ${offer.redeemed ? "done" : "open"}`}>{offer.redeemed ? "Canjeada" : "Disponible"}</span></div>
                  <h3>{offer.description}</h3>
                  <div className="offer-bottom">
                    <div className="seller">POR <b>{offer.seller.slice(0, 6)}…{offer.seller.slice(-4)}</b></div>
                    <div className="offer-action"><strong>{formatEther(offer.priceWei)} <small>AVAX</small></strong>
                      <button className="redeem-button" onClick={() => onRedeem(offer)} disabled={!canRedeem || isWriting}>
                        {offer.redeemed ? "Ya canjeada" : ownOffer ? "Tu oferta" : !isConnected ? "Conecta tu wallet" : wrongNetwork ? "Cambia a Fuji" : "Canjear"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="publish-panel">
          <div className="panel-heading"><span className="panel-icon">＋</span><div><p className="eyebrow">COMPARTE LO QUE SABES</p><h2>Publicar oferta</h2></div></div>
          <p className="panel-intro">Ofrece apuntes o una tutoría. El AVAX de prueba se transfiere a tu wallet cuando alguien canjea.</p>
          {isConnected && balance && <div className="balance-row"><span>Tu saldo en Fuji</span><b>{Number(formatEther(balance.value)).toFixed(3)} AVAX</b></div>}
          <form onSubmit={onCreateOffer} className="offer-form">
            <label>Curso<select value={course} onChange={(event) => setCourse(event.target.value)}>{courses.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>¿Qué ofreces?<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ej. Apuntes de la unidad de matrices" rows={3} maxLength={180} /></label>
            <label>Precio en AVAX de prueba<div className="price-input"><input inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} /><span>AVAX</span></div></label>
            <button className="publish-button" type="submit" disabled={!isConnected || wrongNetwork || isWriting}>{isWriting ? "Esperando confirmación…" : "Publicar oferta"}<span>↗</span></button>
          </form>
          {formError && <p className="inline-error">{formError}</p>}
          {writeError && <p className="inline-error">{writeError.message}</p>}
          {receipt.isLoading && <p className="tx-message">Esperando que Fuji confirme tu transacción…</p>}
          {receipt.isSuccess && transactionUrl && <p className="tx-message success">Transacción confirmada · <a href={transactionUrl} target="_blank" rel="noreferrer">Ver en Snowtrace ↗</a></p>}
          {!isConnected && <p className="wallet-hint">Conecta tu wallet para publicar o canjear. No compartas tu frase semilla.</p>}
          {wrongNetwork && <p className="wallet-hint">Cambia a Fuji para usar AVAX de prueba.</p>}
          {isConnected && balance && balance.value === 0n && <p className="wallet-hint">Necesitas AVAX de prueba para pagar el gas y hacer un canje.</p>}
        </aside>
      </section>
      <footer className="footer"><span>Hecho para aprender en comunidad.</span><span>AVAX Fuji · Chain ID 43113</span><a href="https://testnet.snowtrace.io/address/0x9D0de22186aF3aC49f14930352605AAe8DeE275C" target="_blank" rel="noreferrer">Contrato en Snowtrace ↗</a></footer>
    </main>
  );
}




