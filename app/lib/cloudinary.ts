// Product images are stored in Cloudinary at full size (~600KB each). Cloudinary can resize and
// re-encode on the fly from the URL, so cards download a ~30KB WebP/AVIF instead of the original.

const UPLOAD = "/image/upload/"

/** URL of a Cloudinary image resized to `width` px (never upscaled), in the best format the browser accepts. */
export function cloudinaryUrl(url: string, width: number) {
  const i = url.indexOf(UPLOAD)
  if (!url.includes("res.cloudinary.com") || i === -1) return url
  const at = i + UPLOAD.length
  return `${url.slice(0, at)}f_auto,q_auto,c_limit,w_${width}/${url.slice(at)}`
}

/** src + srcSet for an <img>, so each screen density downloads the size it needs. */
export function cloudinaryImageProps(url: string, widths: number[]) {
  return {
    src: cloudinaryUrl(url, widths[0]),
    srcSet: widths.map((w) => `${cloudinaryUrl(url, w)} ${w}w`).join(", "),
  }
}
