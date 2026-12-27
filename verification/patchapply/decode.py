import sys, zlib, hashlib, os

ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~"
IDX = {c: i for i, c in enumerate(ALPHA)}

def decode_block(text):
    out = bytearray()
    for raw in text.split('\n'):
        line = raw.rstrip('\r')
        if not line:
            continue
        c = line[0]
        if 'A' <= c <= 'Z':
            size = ord(c) - ord('A') + 1
        elif 'a' <= c <= 'z':
            size = ord(c) - ord('a') + 27
        else:
            raise ValueError(f'bad length char {c!r} in line {line[:20]!r}')
        data = line[1:]
        decoded = bytearray()
        for i in range(0, len(data), 5):
            chunk = data[i:i+5]
            if len(chunk) < 5:
                chunk = chunk + ALPHA[-1] * (5 - len(chunk))
            val = 0
            for ch in chunk:
                val = val * 85 + IDX[ch]
            decoded += (val & 0xFFFFFFFF).to_bytes(4, 'big')
        out += decoded[:size]
    return zlib.decompress(bytes(out))

def main():
    enc_path, out_path, expect_hash = sys.argv[1], sys.argv[2], sys.argv[3]
    text = open(enc_path, 'r', encoding='ascii').read()
    content = decode_block(text)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    open(out_path, 'wb').write(content)
    blob = b"blob " + str(len(content)).encode() + b"\0" + content
    h = hashlib.sha1(blob).hexdigest()
    status = 'OK  ' if h == expect_hash else 'FAIL'
    print(f'{status} {out_path} len={len(content)} hash={h} expect={expect_hash}')
    return 0 if h == expect_hash else 1

if __name__ == '__main__':
    sys.exit(main())
