const STRIPE_WIDTH = 40;
const BODY_HEIGHT = 22;
const SCALLOP_HEIGHT = 18;
const HEIGHT = BODY_HEIGHT + SCALLOP_HEIGHT;
const FILLS = ["var(--primary)", "var(--accent)"];

/** Decorative stall awning: alternating primary/accent stripes with a scalloped edge. */
export function MenuAwning() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="100%"
      height={HEIGHT}
      className="awning-enter block"
    >
      {/* A fixed-size tile keeps the scallops round at any width; x centers it. */}
      <pattern
        id="menu-awning"
        x="50%"
        width={STRIPE_WIDTH * FILLS.length}
        height={HEIGHT}
        patternUnits="userSpaceOnUse"
      >
        {FILLS.map((fill, index) => {
          const x = index * STRIPE_WIDTH;
          // One shape per stripe: straight body plus a half-ellipse hanging below.
          return (
            <path
              key={fill}
              fill={fill}
              d={`M${x} 0H${x + STRIPE_WIDTH}V${BODY_HEIGHT}A${STRIPE_WIDTH / 2} ${SCALLOP_HEIGHT} 0 0 1 ${x} ${BODY_HEIGHT}Z`}
            />
          );
        })}
      </pattern>
      <rect width="100%" height={HEIGHT} fill="url(#menu-awning)" />
    </svg>
  );
}
