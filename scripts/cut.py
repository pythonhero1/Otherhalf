"""Turns the photos of the shoes, bags and hats into paper cut-outs. The clothes are 3D: see clothes.mjs.

    pip install pillow numpy scipy onnxruntime
    python scripts/cut.py <folder for the photos> <isnet-general-use.onnx>

Writes public/clothes/*.webp and src/data/cuts.json. """
import io, json, os, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAW, MODEL = sys.argv[1], sys.argv[2]
plan = json.load(open("scripts/extras.json"))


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


def paper(im):
    """Adds the white paper edge."""
    a = np.asarray(im.getchannel("A")) / 255
    o = nd.gaussian_filter(np.clip(11 - nd.distance_transform_edt(a < .5), 0, 1), .7)
    out = Image.fromarray(np.dstack([np.full(o.shape, v) for v in (255, 253, 248)] + [o * 255]).astype("uint8"), "RGBA")
    out.alpha_composite(im)
    return out


def save(im, slug):
    im.save(f"public/clothes/{slug}.webp", quality=80, alpha_quality=85, method=6)
    im.resize((round(im.width * .46), round(im.height * .46)), Image.LANCZOS).save(f"public/clothes/{slug}-s.webp", quality=78, alpha_quality=80, method=6)


def extra(job):
    slug, src = job
    im = by_net(photo(src))
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox()); im.thumbnail((620, 620))
    out = Image.new("RGBA", (im.width + 50, im.height + 50), (255, 255, 255, 0)); out.paste(im, (25, 25))
    out = paper(out); save(out, slug)
    return slug, [out.width, out.height]


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as e:
        list(e.map(photo, plan.values()))
    with ProcessPoolExecutor(2) as e:
        cuts = dict(e.map(extra, plan.items()))
    with open("src/data/cuts.json", "w") as f:
        f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v)}' for k, v in cuts.items()) + "\n}\n")
