import { Image } from "@nyaapet/ui";

const drawing =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 96"><rect width="160" height="96" fill="#e8ebed"/><circle cx="116" cy="26" r="14" fill="#e6a772"/><path d="M0 83 48 30 101 83 144 50 160 69v27H0Z" fill="#658779"/></svg>';

export default function Example() {
  return (
    <Image
      alt="群山与落日"
      width={160}
      height={96}
      src={"data:image/svg+xml," + encodeURIComponent(drawing)}
    />
  );
}
