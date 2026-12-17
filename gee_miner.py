# GEE MINER V1 — Good Earth Enterprise Miner
# Pang-Testnet muna — Safe, walang totoong pera!
# Founder: G-crypto008

import hashlib, time, json, socket, random

print("🌍 GEE MINER V1 — Starting...")
print("⛏️ Founder: G-crypto008")
print("📍 Santa Maria, Bulacan 🇵🇭")
print("="*40)

# GEE Miner Settings — Testnet
POOL_HOST = "testnet.stratum.example.com"  # Palitan mo ng totoong testnet pool mo
POOL_PORT = 3333
WORKER = "G-crypto008.gee001"  # GEE Worker Name mo!
WALLET = "tb1q-your-testnet-wallet-here"  # Testnet wallet mo!

hashrate = 0
shares = 0
accepted = 0
start_time = time.time()

def double_sha256(data):
    return hashlib.sha256(hashlib.sha256(data).digest()).digest()

def mine():
    global shares, accepted, hashrate
    print(f"⛏️ Connecting to Pool: {POOL_HOST}:{POOL_PORT}")
    print(f"👷 Worker: {WORKER}")
    print(f"💼 Wallet: {WALLET}")
    print("⚡ Mining on Testnet — CPU Mode...")
    print("="*40)
    nonce = 0
    while True:
        # Simple mining simulation — CPU hashing
        # Sa totoong miner, dito yung Stratum protocol
        header = f"GEE-BLOCK-{nonce}-{time.time()}".encode()
        h = double_sha256(header)
        hashrate += 1
        nonce += 1
        # Kung may 4 na zero sa unahan — SHARE FOUND!
        if h.hex().startswith("0000"):
            shares += 1
            accepted += 1
            elapsed = time.time() - start_time
            hs = hashrate / elapsed if elapsed > 0 else 0
            print(f"✅ SHARE ACCEPTED! #{accepted} | Nonce: {nonce} | Hash: {h.hex()[:16]}... | Hashrate: {hs:.2f} H/s")
        if nonce % 5000 == 0:
            elapsed = time.time() - start_time
            hs = hashrate / elapsed if elapsed > 0 else 0
            print(f"⚡ Mining... Hashrate: {hs:.2f} H/s | Shares: {shares} | Accepted: {accepted} | Nonce: {nonce}")

if __name__ == "__main__":
    try:
        mine()
    except KeyboardInterrupt:
        print("\n🛑 GEE Miner Stopped. Salamat, Pre!")
        print(f"📊 Total Shares: {shares} | Accepted: {accepted}")
