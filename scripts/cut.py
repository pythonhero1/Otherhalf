"""Turns the studio photos into paper cut-outs that all meet at the same waist.

    pip install pillow numpy scipy onnxruntime
    python scripts/cut.py <folder for the photos> <isnet-general-use.onnx>

Writes public/clothes/*.webp and src/data/cuts.json. A cut is measured in units:
the phone is 390 units wide, and every waist is 128 of them.
"""
import io, json, os, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAW, MODEL = sys.argv[1], sys.argv[2]
WAIST, SCALE, ROOM = 128, 2.6, 20
plan = json.load(open("scripts/clothes.json"))


def photo(src):
    kind, key = src.split(":")
    file = f"{RAW}/{key if kind == 'pexels' else 'u' + key}.jpg"
    if not os.path.exists(file):
        url = f"https://images.pexels.com/photos/{key}/pexels-photo-{key}.jpeg?auto=compress&w=1400" if kind == "pexels" else f"https://images.unsplash.com/photo-{key}?w=1200&q=85&fm=jpg"
        open(file, "wb").write(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read())
    return Image.open(file).convert("RGB")


def by_net(im):
    """Finds the subject with IS-Net."""
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 2
    net = ort.InferenceSession(MODEL, o)
    x = (np.asarray(im.resize((1024, 1024), Image.LANCZOS), dtype="float32") / 255 - .5)[None].transpose(0, 3, 1, 2)
    m = np.clip((net.run(None, {net.get_inputs()[0].name: x})[0][0, 0] - .06) / .86, 0, 1)
    out = im.copy(); out.putalpha(Image.fromarray((m * 255).astype("uint8")).resize(im.size, Image.LANCZOS))
    return out


def by_white(im, coloured, least):
    """Keeps whatever isn't the white wall. This is how white clothes survive."""
    px = np.asarray(im).astype("float32")
    d = nd.gaussian_filter(255 - px.min(2), .8)
    lab, n = nd.label(d < 5)
    edge = {*lab[0], *lab[:, 0], *lab[:, -1], *lab[-1]} - {0}
    size = nd.sum(np.ones_like(lab), lab, range(n + 1))
    wall = np.isin(lab, [k for k in edge if size[k] > 300])
    if coloured:  # gaps between the arms and the body are wall too, unless the clothes are white
        gaps = np.isin(lab, [k for k in range(1, n + 1) if size[k] > 2500 and k not in edge])
        gaps &= np.arange(px.shape[0])[:, None] < px.shape[0] * least
        wall |= nd.binary_dilation(gaps, iterations=2)
    keep = nd.binary_erosion(~wall, iterations=2)
    lab, n = nd.label(keep); size = nd.sum(keep, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.where(size > size.max() * .02)[0])
    a = np.clip(nd.gaussian_filter(keep.astype("float32"), 1.3) * 1.5 - .25, 0, 1)
    k = np.clip(a, .25, 1)[..., None]
    px = np.where((a[..., None] > .02) & (a[..., None] < .98), np.clip((px - 255 * (1 - k)) / k, 0, 255), px)
    return Image.fromarray(np.dstack([px, a * 255]).astype("uint8"), "RGBA")


def paper(im, open_side=None):
    """Adds the white paper edge, except along the waist."""
    a = np.asarray(im.getchannel("A")) / 255
    pad = {"bottom": ((0, 40), (0, 0)), "top": ((40, 0), (0, 0)), None: ((0, 0), (0, 0))}[open_side]
    dist = nd.distance_transform_edt(np.pad(a, pad, mode="edge") < .5)
    dist = dist[:-40] if open_side == "bottom" else dist[40:] if open_side == "top" else dist
    o = nd.gaussian_filter(np.clip(11 - dist, 0, 1), .7)
    out = Image.fromarray(np.dstack([np.full(o.shape, v) for v in (255, 253, 248)] + [o * 255]).astype("uint8"), "RGBA")
    out.alpha_composite(im)
    return out


def save(im, slug):
    im.save(f"public/clothes/{slug}.webp", quality=80, alpha_quality=85, method=6)
    im.resize((round(im.width * .46), round(im.height * .46)), Image.LANCZOS).save(f"public/clothes/{slug}-s.webp", quality=78, alpha_quality=80, method=6)


def half(job):
    slug, top, (src, cx, y, w, how) = job
    im = photo(src)
    im = by_net(im) if how == "net" else by_white(im, slug not in ("big-tee-white", "pearl-tank", "frill-cami"), .6 if slug.startswith("rib") else .97)
    s = WAIST * SCALE / (w * im.width)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    cut = round(y * im.height)
    im = im.crop((0, 0, im.width, cut) if top else (0, cut, im.width, im.height))
    px = np.asarray(im).copy(); h, wide = px.shape[:2]; Y, X = np.mgrid[0:h, 0:wide]
    # where the photo ended, a slanted snip reads better than a straight one
    snip = (Y < 8 + X * .075) | (X < 3 + (h - Y) * .05) | (X > wide - 4 - Y * .045) if top else Y > h - 4 - X * .05
    px[..., 3][snip] = 0
    im = Image.fromarray(px, "RGBA")
    box = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    left, right = box[0], box[2]
    im = im.crop((left, box[1] if top else 0, right, im.height if top else box[3]))
    out = Image.new("RGBA", (im.width + 2 * ROOM, im.height + ROOM), (255, 255, 255, 0))
    out.paste(im, (ROOM, ROOM if top else 0))
    out = paper(out, "bottom" if top else "top"); save(out, slug)
    return slug, [round(out.width / SCALE, 1), round(out.height / SCALE, 1), round((cx * wide - left + ROOM) / SCALE, 1)]


def extra(job):
    slug, src = job
    im = by_net(photo(src))
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox()); im.thumbnail((620, 620))
    out = Image.new("RGBA", (im.width + 50, im.height + 50), (255, 255, 255, 0)); out.paste(im, (25, 25))
    out = paper(out); save(out, slug)
    return slug, [out.width, out.height]


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as e:
        list(e.map(photo, [v[0] for k in ("top", "bottom") for v in plan[k].values()] + list(plan["extra"].values())))
    with ProcessPoolExecutor(2) as e:
        cuts = dict([*e.map(half, [(s, k == "top", v) for k in ("top", "bottom") for s, v in plan[k].items()]), *e.map(extra, plan["extra"].items())])
    with open("src/data/cuts.json", "w") as f:
        f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v)}' for k, v in cuts.items()) + "\n}\n")
