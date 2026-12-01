"""Cut an MP3 to [start, end) seconds on frame boundaries, no re-encode.

usage: python scripts/trim-mp3.py in.mp3 out.mp3 START END
ponytail: MPEG-1/2 Layer III CBR/VBR frames only; the first kept frame may click faintly (bit reservoir).
"""
import sys

BR = {1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],   # MPEG-1 L3
      2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}       # MPEG-2/2.5 L3
SR = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def frames(b):
    i = 0
    if b[:3] == b"ID3":  # skip ID3v2 tag
        i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127))
    while i + 4 <= len(b):
        if b[i] != 0xFF or (b[i + 1] & 0xE0) != 0xE0:
            i += 1
            continue
        ver = (b[i + 1] >> 3) & 3
        bri, sri, pad = b[i + 2] >> 4, (b[i + 2] >> 2) & 3, (b[i + 2] >> 1) & 1
        if ver == 1 or bri in (0, 15) or sri == 3 or (b[i + 1] >> 1) & 3 != 1:
            i += 1
            continue
        sr = SR[ver][sri]
        spf = 1152 if ver == 3 else 576
        size = (spf // 8) * BR[1 if ver == 3 else 2][bri] * 1000 // sr + pad
        yield i, size, spf / sr
        i += size


def trim(src, dst, start, end):
    b = open(src, "rb").read()
    out, t = bytearray(), 0.0
    for off, size, dur in frames(b):
        if start <= t < end:
            out += b[off:off + size]
        t += dur
        if t >= end:
            break
    open(dst, "wb").write(out)
    return sum(d for _, _, d in frames(bytes(out)))


if __name__ == "__main__":
    src, dst, s, e = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    got = trim(src, dst, s, e)
    assert abs(got - (e - s)) < 0.1, f"expected {e - s}s, got {got:.2f}s"
    print(f"ok {got:.1f}s")
