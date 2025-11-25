"use client";

import { useState, useEffect } from "react";
import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";

export default function Home() {
  const [publicKey, setPublicKey] = useState("");
  const [solBalance, setSolBalance] = useState<number | null>(null);
  const [tokens, setTokens] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connection = new Connection("https://api.mainnet-beta.solana.com");

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setSolBalance(null);
    setTokens([]);
    setTransactions([]);

    try {
      const pubKey = new PublicKey(publicKey);
      const balance = await connection.getBalance(pubKey);
      setSolBalance(balance / LAMPORTS_PER_SOL);

      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(pubKey, {
        programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
      });

      setTokens(tokenAccounts.value);

      const signatures = await connection.getSignaturesForAddress(pubKey, { limit: 10 });
      setTransactions(signatures);

    } catch (err) {
      setError("Invalid public key. Please enter a valid Solana wallet address.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!publicKey) {
      setSolBalance(null);
      setTokens([]);
      setTransactions([]);
      setError(null);
    }
  }, [publicKey]);

  return (
    <main className="flex min-h-screen flex-col items-center p-8 bg-gray-50">
      <div className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Solana Wallet Viewer</h1>
        <div className="flex w-full max-w-lg mx-auto items-center space-x-2 bg-white p-2 rounded-lg shadow-md">
          <input
            type="text"
            value={publicKey}
            onChange={(e) => setPublicKey(e.target.value)}
            placeholder="Enter Solana Public Key"
            className="flex-grow p-2 border-none rounded-md focus:outline-none"
          />
          <button
            onClick={handleSearch}
            disabled={loading || !publicKey}
            className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-1 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">SOL Balance</h2>
            {solBalance !== null ? (
              <p className="text-xl text-gray-800">{solBalance.toLocaleString()} SOL</p>
            ) : (
              <p className="text-gray-500">Enter a public key to see the SOL balance.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">SPL Tokens</h2>
            {tokens.length > 0 ? (
              <ul className="space-y-4">
                {tokens.map((token, index) => (
                  <li key={index} className="border-b pb-2">
                    <p className="font-semibold text-gray-800">Mint:</p>
                    <p className="text-sm text-gray-600 truncate">{token.account.data.parsed.info.mint}</p>
                    <p className="font-semibold text-gray-800 mt-1">Amount:</p>
                    <p className="text-sm text-gray-600">{token.account.data.parsed.info.tokenAmount.uiAmountString}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No SPL tokens found for this wallet.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">Transaction History</h2>
            {transactions.length > 0 ? (
              <ul className="space-y-4">
                {transactions.map((tx, index) => (
                  <li key={index} className="border-b pb-2">
                    <a
                      href={`https://explorer.solana.com/tx/${tx.signature}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline text-sm break-all"
                    >
                      {tx.signature}
                    </a>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Block: {tx.slot}</span>
                      <span>{new Date(tx.blockTime! * 1000).toLocaleString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No recent transactions found for this wallet.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}