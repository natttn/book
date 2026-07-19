#!/usr/bin/env python3
"""
Rewrite qr.svg to point at a new URL.

    pip install segno
    python3 regenerate-qr.py "https://your-new-link"

Then open app.html and set BOOKING_URL to the same string, and bump CACHE in
sw.js. All three have to agree or phones will keep serving the old code.
"""
import sys
import subprocess

try:
    import segno
except ImportError:
    sys.exit("segno is not installed. Run:  pip install segno")

if len(sys.argv) != 2:
    sys.exit(__doc__)

url = sys.argv[1].strip()
if not url.startswith(("http://", "https://")):
    sys.exit(f"That doesn't look like a URL: {url!r}")

# error='m' is a floor, not a ceiling — segno raises the correction level for
# free whenever a stronger one fits in the same symbol version.
qr = segno.make(url, error="m")

# border=4 is the quiet zone the QR spec requires. Anything less scans badly
# in the real world even though it looks fine on screen.
qr.save("qr.svg", scale=10, border=4, dark="#14171A", light="#FFFFFF")

print(f"qr.svg written  |  {qr.symbol_size(border=4)[0]} modules  |  ECC {qr.error.upper()}")
print(f"encodes: {url}")

# Verify rather than trust: decode the image we just wrote and compare.
try:
    import cv2  # pip install opencv-python-headless
except ImportError:
    print("\nNot verified (pip install opencv-python-headless to enable).")
    print("Scan it with your phone camera before relying on it.")
else:
    qr.save("_verify.png", scale=8, border=4)
    decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread("_verify.png"))
    subprocess.run(["rm", "-f", "_verify.png"])
    if decoded == url:
        print("verified: decodes back to the same URL")
    else:
        # OpenCV's detector is flaky on synthetic images, so an empty result
        # is inconclusive rather than proof of a bad code.
        print(f"could not confirm (decoder returned {decoded!r})")
        print("Scan it with your phone camera before relying on it.")
