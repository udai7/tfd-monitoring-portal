import Image from "next/image";

export function StateEmblem({
  size = 48,
  light = false,
}: {
  size?: number;
  light?: boolean;
}) {
  return (
    <span
      className="crest-emblem inline-flex shrink-0"
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/ashok-stambh.png"
        alt="State Emblem of India"
        width={size}
        height={size}
        className={light ? "brightness-0 invert" : undefined}
        style={{ width: size, height: size }}
      />
    </span>
  );
}

export function TripuraLogo({
  size = 52,
  priority = false,
  animated = false,
}: {
  size?: number;
  priority?: boolean;
  animated?: boolean;
}) {
  return (
    <span
      className={
        animated
          ? "crest-mark crest-mark--seal is-animated"
          : "crest-mark crest-mark--seal"
      }
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/gov.png"
        alt="Government of Tripura"
        width={size}
        height={size}
        className="crest-img object-contain"
        style={{ width: size, height: size }}
        priority={priority}
      />
      {animated ? <span className="crest-sheen" aria-hidden="true" /> : null}
    </span>
  );
}