import { getImageProps, type ImageProps } from "next/image";
import { preload } from "react-dom";

/** Resized photo as a plain <img>: same files as next/image, no browser code. Server components only. */
export function Photo({ priority, ...rest }: ImageProps) {
  const { props } = getImageProps({ ...rest, priority });
  if (priority) {
    preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: props.sizes, fetchPriority: "high" });
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt is required by ImageProps
  return <img {...props} />;
}
