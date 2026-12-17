# ============================================================
# GEE MINER V2 — REAL STRATUM V1 MINER
# Good Earth Enterprise • Founder: G-crypto008
# Santa Maria, Bulacan, Philippines
# TESTNET ONLY — Safe, No Real Money!
# ============================================================
import socket
import json
import hashlib
import struct
import time
import binascii
import random
import threading

# --- CONFIG — PALITAN MO DITO PRE! ---
POOL_HOST = "testnet4.stratum.braiins.com"
POOL_PORT = 3333
WORKER_NAME = "G-crypto008.gee001"
WORKER_PASS = "x"
# Testnet wallet mo — kuha ka sa https://testnet-faucet.mempool.space
TESTNET_WALLET = "tb1q-your-testnet-wallet-here"

print("🌍 GEE MINER V2 — REAL MINER STARTING...")
print("⛏️ Founder: G-crypto008")
print(f"👷 Worker: {WORKER_NAME}")
print(f"📡 Pool: {POOL_HOST}:{POOL_PORT}")
print(f"💼 Wallet: {TESTNET_WALLET}")
print("="*55)
print("⚠️ TESTNET MODE — No real BTC, for learning only!")
print("="*55)

def double_sha256(data: bytes) -> bytes:
    return hashlib.sha256(hashlib.sha256(data).digest()).digest()

def merkle_root(coinbase_hash, merkle_branch):
    current = coinbase_hash
    for branch in merkle_branch:
        current = double_sha256(current + binascii.unhexlify(branch))
    return current

class GeeMiner:
    def __init__(self):
        self.sock = None
        self.extranonce1 = ""
        self.extranonce2_size = 4
        self.job_id = ""
        self.prevhash = ""
        self.coinb1 = ""
        self.coinb2 = ""
        self.merkle_branch = []
        self.version = ""
        self.nbits = ""
        self.ntime = ""
        self.clean_jobs = True
        self.target = None
        self.running = True
        self.shares = 0
        self.accepted = 0
        self.rejected = 0
        self.hashes = 0
        self.start_time = time.time()
        self.lock = threading.Lock()

    def send(self, obj):
        msg = json.dumps(obj) + "\n"
        self.sock.sendall(msg.encode())

    def connect(self):
        print(f"📡 Connecting to {POOL_HOST}:{POOL_PORT}...")
        self.sock = socket.create_connection((POOL_HOST, POOL_PORT), timeout=30)
        # 1. Subscribe
        self.send({"id": 1, "method": "mining.subscribe", "params": ["GEE Miner V2/1.0"]})
        # 2. Authorize
        self.send({"id": 2, "method": "mining.authorize", "params": [WORKER_NAME, WORKER_PASS]})
        print("✅ Connected! Waiting for job from pool...")
        threading.Thread(target=self.listen, daemon=True).start()

    def listen(self):
        buf = ""
        while self.running:
            try:
                data = self.sock.recv(4096).decode()
                if not data:
                    print("❌ Pool disconnected!")
                    break
                buf += data
                while "\n" in buf:
                    line, buf = buf.split("\n", 1)
                    if not line.strip():
                        continue
                    try:
                        msg = json.loads(line)
                        self.handle_msg(msg)
                    except:
                        pass
            except Exception as e:
                print(f"Listen error: {e}")
                break

    def handle_msg(self, msg):
        # Subscribe result
        if msg.get("id") == 1 and "result" in msg:
            res = msg["result"]
            self.extranonce1 = res[1]
            self.extranonce2_size = res[2]
            print(f"✅ Subscribed! Extranonce1: {self.extranonce1} | Size: {self.extranonce2_size}")
        # Authorize result
        if msg.get("id") == 2:
            if msg.get("result"):
                print(f"✅ Authorized as {WORKER_NAME}!")
            else:
                print(f"❌ Auth failed: {msg.get('error')}")
        # New Job
        if msg.get("method") == "mining.notify":
            p = msg["params"]
            with self.lock:
                self.job_id = p[0]
                self.prevhash = p[1]
                self.coinb1 = p[2]
                self.coinb2 = p[3]
                self.merkle_branch = p[4]
                self.version = p[5]
                self.nbits = p[6]
                self.ntime = p[7]
                self.clean_jobs = p[8]
            print(f"📦 New Job: {self.job_id} | Prev: {self.prevhash[:16]}... | Clean: {self.clean_jobs}")
        # Difficulty
        if msg.get("method") == "mining.set_difficulty":
            diff = msg["params"][0]
            # Target = diff1 / difficulty
            max_target = 0x00000000FFFF0000000000000000000000000000000000000000000000000000
            self.target = max_target // diff
            print(f"🎯 Difficulty set: {diff} | Target: {hex(self.target)[:20]}...")
        # Share result
        if msg.get("id") and msg.get("id") >= 100:
            if msg.get("result"):
                self.accepted += 1
                print(f"✅ SHARE ACCEPTED! Total Accepted: {self.accepted} | Rejected: {self.rejected}")
            else:
                self.rejected += 1
                print(f"❌ Share Rejected: {msg.get('error')} | Accepted: {self.accepted}")

    def mine(self):
        share_id = 100
        while self.running:
            with self.lock:
                if not self.job_id:
                    time.sleep(0.5)
                    continue
                job_id = self.job_id
                prevhash = self.prevhash
                coinb1 = self.coinb1
                coinb2 = self.coinb2
                merkle_branch = list(self.merkle_branch)
                version = self.version
                nbits = self.nbits
                ntime = self.ntime
                extranonce1 = self.extranonce1
                target = self.target or (2**256 - 1)

            # Build coinbase
            extranonce2 = binascii.hexlify(random.randbytes(self.extranonce2_size)).decode()
            coinbase = coinb1 + extranonce1 + extranonce2 + coinb2
            coinbase_hash = double_sha256(binascii.unhexlify(coinbase))
            root = merkle_root(coinbase_hash, merkle_branch)

            # Build header — 80 bytes
            # version(4) + prevhash(32) + merkle(32) + ntime(4) + nbits(4) + nonce(4)
            prev_bytes = binascii.unhexlify(prevhash)[::-1]
            root_bytes = root[::-1]
            ver_bytes = struct.pack("<I", int(version, 16))
            time_bytes = struct.pack("<I", int(ntime, 16))
            bits_bytes = struct.pack("<I", int(nbits, 16))

            # Mine nonces
            for nonce in range(0, 200000):
                if not self.running:
                    return
                # Check if job changed
                with self.lock:
                    if self.job_id != job_id:
                        break
                nonce_bytes = struct.pack("<I", nonce)
                header = ver_bytes + prev_bytes + root_bytes + time_bytes + bits_bytes + nonce_bytes
                h = double_sha256(header)
                self.hashes += 1
                # Check if hash < target — SHARE FOUND!
                if int.from_bytes(h[::-1], "big") < target:
                    print(f"💎 SHARE FOUND! Nonce: {nonce} | Hash: {h.hex()[:20]}...")
                    share_id += 1
                    self.shares += 1
                    # Submit share
                    try:
                        self.send({
                            "id": share_id,
                            "method": "mining.submit",
                            "params": [WORKER_NAME, job_id, extranonce2, ntime, format(nonce, '08x')]
                        })
                    except Exception as e:
                        print(f"Submit error: {e}")
                    break

            # Stats every 10 sec
            if int(time.time() - self.start_time) % 10 == 0:
                elapsed = time.time() - self.start_time
                hs = self.hashes / elapsed if elapsed > 0 else 0
                print(f"⚡ Mining... {hs:.2f} H/s | Shares: {self.shares} | Accepted: {self.accepted} | Rejected: {self.rejected}")

    def run(self):
        self.connect()
        time.sleep(2)
        self.mine()

if __name__ == "__main__":
    miner = GeeMiner()
    try:
        miner.run()
    except KeyboardInterrupt:
        print("\n🛑 GEE Miner Stopped!")
        print(f"📊 Total Hashes: {miner.hashes} | Shares: {miner.shares} | Accepted: {miner.accepted} | Rejected: {miner.rejected}")
        print("Salamat, Pre! 🌍⛏️")
    except Exception as e:
        print(f"❌ Error: {e}")
        print("💡 Tip: Check your internet, pool address, and testnet wallet!")
