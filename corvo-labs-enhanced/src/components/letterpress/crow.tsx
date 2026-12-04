import { cn } from '@/lib/utils'

/**
 * The Letterpress crow: the hand-drawn charcoal corvid from the approved
 * design (pass 3). One drawing, two color contexts driven by CSS custom
 * properties --crow-mass (body fill) and --crow-detail (stroke work), set
 * by the `variant`. Charcoal texture comes from SVG turbulence filters.
 *
 * The geometry is defined once in <CrowSprite /> and stamped wherever a
 * crow appears via <use>, so a page with four crows carries the ~11 kB
 * drawing once instead of four times. CSS custom properties pierce the
 * <use> shadow tree, which is what lets one definition serve both ink and
 * paper variants.
 */

const VARIANT_VARS: Record<'ink' | 'paper', React.CSSProperties> = {
  ink: {
    ['--crow-mass' as string]: '#1B1512',
    ['--crow-detail' as string]: '#F5F2E9',
  },
  paper: {
    ['--crow-mass' as string]: '#F5F2E9',
    ['--crow-detail' as string]: '#181310',
  },
}

/**
 * Mount once per page (site-chrome mounts it on every Letterpress route):
 * holds the crow's filters and geometry for <use href="#crow-art">.
 * Zero-size and absolutely positioned so it takes no layout space.
 */
export function CrowSprite() {
  return (
    <svg
      aria-hidden
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'absolute' }}
    >
      <defs>
        <filter id="crow-chA" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.017 0.022" numOctaves="4" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
        </filter>
        <filter id="crow-chAf" x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.8" />
        </filter>
        <g id="crow-art">
          <g className="crow-mass" transform="translate(46.877,10.517) scale(0.11209)" filter="url(#crow-chA)">
            <path d="m 341.51,252.14 c 9.74,-49.33 67.4,-89.57 112.73,-92.7 6.23,-2.19 26.2,-15.3 42.54,-21.19 100.58,-53.64 182.44,-23.06 196.79,-15.14 14.35,8.85 58.74,43.95 87.62,70.6 46.92,30.4 61.33,78.13 78.82,99.26 34.04,52.97 73.87,87.75 125.99,142.09 56.64,53.4 99,153.44 104.85,174.34 13.36,7.78 31.67,28.92 74.08,45.96 158.22,24.54 297.15,345.48 349.77,566.36 36.09,47.22 27.31,185.07 44.41,216.54 22.99,43.66 64.84,370.34 88.39,405.74 6.49,14.61 1.82,66.59 15.15,110.48 7.21,23.7 41.15,177.04 58.9,217.37 26.19,59.89 50.41,208.71 78.37,257.07 85.25,148.73 102.91,260.72 125.34,303.32 3.63,9.81 -6.14,28.94 -14.52,13.99 -6.91,-10.92 -6.93,-13.94 -11.18,-9.97 -8.51,9.94 -14.63,16.56 -10.9,32.45 10.63,21.19 -1.6,34.11 11.43,56.95 14.89,30.46 42.54,114.55 53.71,151.96 -2.4,51.65 -9.84,70.85 -58.77,57.94 -23.92,-6.95 -39.08,-34.1 -49.71,-68.53 -8.51,-15.23 -30.31,-10.59 -40.42,-2.65 -51.58,102.97 -226.25,68.21 -265.07,13.24 -38,-56.63 -145.58,-284.25 -167.09,-324.4 -41.74,-17.09 -114.34,-125.66 -125.1,-189.44 -1.74,-11.34 -15.32,-9.73 -19.14,-5.3 -17.36,62.5 -16.53,87.12 -2.13,103.3 12.89,33.98 -8.15,61.86 -36.16,60.92 -107.73,-9.37 -183.52,4.36 -193.25,1.1 -5.22,-7.95 -58.36,-0.13 -50.73,-30.85 5.37,-12.92 24.9,-36.47 39.79,-55 5.87,-8.25 18.16,-7.95 31.91,-7.95 21.27,0 25.13,0.93 43.52,-1.87 7.87,-3.75 11.5,-10.01 37.17,-15.25 10.64,-37.09 58.06,-76.36 66.57,-89.6 12.26,-12.31 8.4,-20.58 15.51,-33.82 3.35,-16.05 2.12,-26.81 -6.62,-35.99 -59.88,-48.5 -145.95,-78.33 -184.51,-109.21 -33.3,-16.82 -57.6,-15.41 -63.24,-1.41 -19.16,48.64 -41.91,68.14 -48.55,79.77 -11.15,21.01 -22.52,31.63 -30.01,32.57 -12.77,0 -38.16,49.87 -61.69,98 -17.51,35.02 -6.38,94.87 8.51,98 6.62,-3.42 10.25,-10.76 36.16,5.29 6.36,10.44 10.25,19.64 17.02,34.44 -0.76,12.92 -5.01,26.48 -30.04,28.97 -25.03,0.62 -48.81,1.39 -59.3,-2.48 -25.52,-13.25 -46.79,-5.31 -57.43,0 -81.32,-1.27 -136.13,5.29 -153.14,0 -20.78,-8.12 -10.77,-25.23 19.4,-38.64 9.86,-3.11 29.63,-7.79 56.79,-10.59 23.39,-4.68 35.01,-20.71 40.28,-42.38 16.54,-60.07 64.06,-88.66 78.95,-114.83 11.13,-17.73 31.44,-47.38 36.92,-72.75 18.26,-21.61 15.74,-60.03 1.63,-86.33 -20.13,-33.79 -30.06,-89.3 -51.31,-117.32 -109.23,-148.81 -150.02,-262.08 -182.51,-314.8 -35.42,-31.04 -75.85,-151.84 -100.95,-292.09 -8.39,-46.58 -38.86,-83.53 -75.83,-293.28 -19.79,-101.13 -51.63,-224.71 -4.17,-359.81 19.64,-33.95 16.74,-83.76 34.03,-145.68 0,-29.13 -7.65,-64.95 6.38,-84.75 -0.25,-13.24 0.13,-22.45 -13.25,-31.62 C 378.58,599.61 375.2,584.79 374.71,566.6 353.16,541.85 371.19,532.46 347.92,514.38 322.39,503.78 305.38,495.83 299,479.94 287.35,475.29 273.77,473.71 232.86,468.25 176.16,458.11 92.83,441.63 65.02,421.67 52.26,411.08 44.01,409.2 60.77,388.34 c 49.09,-58.33 128.63,-90.97 210.57,-109.7 12.77,0 21.9,-4.84 27.66,-10.59 20.04,-13.24 40.41,-15.89 42.54,-15.89 z" fill="var(--crow-mass, #1B1512)" fillOpacity=".97" stroke="var(--crow-mass, #1B1512)" strokeWidth="6" strokeLinejoin="round" />
          </g>
          <g className="crow-detail" filter="url(#crow-chAf)" opacity="0.7">
            <path className="ck bill-culmen" d="M 60 52 C 78 47, 98 42, 117 39" fill="none" strokeLinecap="round" />
            <path className="ck bill-lower" d="M 60 62 C 78 65, 98 66, 115 65" fill="none" strokeLinecap="round" />
            <path className="ck bill-gape" d="M 62 57 C 80 57, 98 58, 114 60" fill="none" strokeLinecap="round" />
            <path className="ck bill-bristle" d="M 100.0 47.0 L 97.2 42.1" fill="none" strokeLinecap="round" />
            <path className="ck bill-bristle" d="M 104.5 45.5 L 102.7 41.3" fill="none" strokeLinecap="round" />
            <path className="ck bill-bristle" d="M 109.0 44.0 L 106.8 39.8" fill="none" strokeLinecap="round" />
            <path className="ck bill-bristle" d="M 113.5 42.5 L 111.4 38.4" fill="none" strokeLinecap="round" />
            <path className="ck bill-bristle" d="M 118.0 41.0 L 115.2 37.6" fill="none" strokeLinecap="round" />
            <path className="ck eye" d="M 107.6 31.9 C 108.8 30.0 112.3 29.2 114.8 30.2 C 117.1 31.1 118.0 33.4 116.8 35.2 C 115.5 37.2 112.1 37.9 109.7 36.9 C 107.5 36.0 106.5 33.8 107.6 31.9 Z" fill="none" stroke="var(--crow-detail, #F5F2E9)" strokeWidth="1.2" />
            <path className="ck eye-sketch" d="M 108.6 32.3 C 109.7 30.9 112.4 30.2 114.6 31.0" fill="none" stroke="var(--crow-detail, #F5F2E9)" strokeWidth="0.8" opacity="0.6" />
            <path d="M 109.2 33.5 C 109.6 32.3 110.9 31.7 112.1 32.1 C 113.3 32.5 113.9 33.6 113.4 34.7 C 112.9 35.9 111.5 36.4 110.4 35.9 C 109.3 35.4 108.8 34.6 109.2 33.5 Z" fill="var(--crow-detail, #F5F2E9)" />
            <path className="ck eye-spark" d="M 114.6 32.0 C 115.2 32.4 115.6 33.0 115.7 33.6" fill="none" stroke="var(--crow-detail, #F5F2E9)" strokeWidth="0.9" strokeLinecap="round" opacity="0.75" />
            <path className="ck hackle" d="M 104 74 Q 108.7 86.0 112 88" fill="none" strokeLinecap="round" />
            <path className="ck hackle" d="M 108 84 Q 116.3 94.0 118 98" fill="none" strokeLinecap="round" />
            <path className="ck hackle" d="M 113 95 Q 119.7 103.0 124 110" fill="none" strokeLinecap="round" />
            <path className="ck hackle" d="M 119 106 Q 124.1 117.9 130 121" fill="none" strokeLinecap="round" />
            <path className="ck hackle" d="M 126 117 Q 135.6 128.5 137 132" fill="none" strokeLinecap="round" />
            <path className="ck hackle" d="M 133 128 Q 140.7 136.2 145 143" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 118.0 126.0 q 5.7 7.1 11.4 1.9" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 128.8 125.8 q 6.0 5.3 11.9 0.6" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 139.6 121.3 q 6.6 6.0 13.2 1.1" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 150.4 122.6 q 7.6 4.0 15.1 0.3" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 161.2 124.3 q 8.1 6.8 16.2 1.4" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 122.0 145.9 q 6.4 7.3 12.8 -0.3" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 133.6 146.5 q 6.1 7.4 12.1 -0.8" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 145.2 141.1 q 7.5 4.1 14.9 -1.4" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 156.8 146.6 q 6.5 5.3 12.9 0.5" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 168.4 145.4 q 7.8 7.2 15.7 0.4" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 127.0 164.7 q 5.9 5.1 11.7 -1.7" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 139.4 166.4 q 9.4 5.0 18.8 1.3" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 151.8 162.3 q 7.2 4.3 14.4 -1.9" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 164.2 161.9 q 6.9 6.2 13.8 2.0" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 176.6 163.5 q 7.0 5.4 14.0 0.5" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 133.0 183.5 q 5.6 7.0 11.2 -0.3" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 148.8 186.0 q 6.2 6.7 12.4 0.1" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 164.5 185.6 q 8.0 5.9 16.0 -0.3" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 180.3 182.4 q 5.5 5.3 11.1 0.2" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 140.0 202.7 q 9.5 7.3 18.9 0.4" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 155.5 201.6 q 9.3 6.3 18.6 0.4" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 171.0 201.7 q 5.9 7.3 11.8 0.7" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 186.5 203.8 q 8.6 6.6 17.2 1.5" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 149.0 223.0 q 6.0 5.8 12.0 -1.7" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 168.0 226.4 q 6.9 6.8 13.7 0.0" fill="none" strokeLinecap="round" />
            <path className="ck scallop" d="M 187.0 221.4 q 5.9 6.2 11.7 -0.2" fill="none" strokeLinecap="round" />
            <path className="ck covert" d="M 150 128 C 175 140, 196 158, 210 180" fill="none" strokeLinecap="round" />
            <path className="ck covert" d="M 158 140 C 182 152, 202 170, 214 192" fill="none" strokeLinecap="round" />
            <path className="ck covert" d="M 167 153 C 189 165, 207 182, 218 203" fill="none" strokeLinecap="round" />
            <path className="ck covert" d="M 176 166 C 196 178, 212 194, 222 214" fill="none" strokeLinecap="round" />
            <path className="ck primary" d="M 190 130 C 214 152, 228 178, 238 210" fill="none" strokeLinecap="round" />
            <path className="ck primary" d="M 200 138 C 222 160, 234 186, 242 220" fill="none" strokeLinecap="round" />
            <path className="ck primary" d="M 209 148 C 228 170, 239 196, 246 232" fill="none" strokeLinecap="round" />
            <path className="ck primary" d="M 216 158 C 233 180, 243 206, 250 244" fill="none" strokeLinecap="round" />
            <path className="ck split" d="M 236 214 L 246 258" fill="none" strokeLinecap="round" />
            <path className="ck split" d="M 243 226 L 252 268" fill="none" strokeLinecap="round" />
            <path className="ck split" d="M 249 240 L 258 280" fill="none" strokeLinecap="round" />
            <path className="ck split" d="M 254 254 L 262 292" fill="none" strokeLinecap="round" />
            <path className="ck mantle" d="M 196 104 L 208 112" fill="none" strokeLinecap="round" />
            <path className="ck mantle" d="M 205 114 L 218 123" fill="none" strokeLinecap="round" />
            <path className="ck mantle" d="M 213 125 L 226 135" fill="none" strokeLinecap="round" />
            <path className="ck tail" d="M 230 246 L 252 322" fill="none" strokeLinecap="round" />
            <path className="ck tail" d="M 238 244 L 260 318" fill="none" strokeLinecap="round" />
            <path className="ck tail" d="M 246 243 L 267 314" fill="none" strokeLinecap="round" />
            <path className="ck belly" d="M 168 262 C 184 276, 202 284, 220 285" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 183 268 L 189 269.9" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 183 278 L 189 278.1" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 183 288 L 189 289.9" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 215 268 L 221 269.9" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 215 278 L 221 279.2" fill="none" strokeLinecap="round" />
            <path className="ck legscale" d="M 215 288 L 221 289.2" fill="none" strokeLinecap="round" />
            <path className="ck claw" d="M 180 316 L 172 319" fill="none" strokeLinecap="round" />
            <path className="ck claw" d="M 224 314 L 232 317" fill="none" strokeLinecap="round" />
            <path className="ck claw" d="M 200 318 L 193 321" fill="none" strokeLinecap="round" />
            <path className="ck ground" d="M 70 348 C 130 344, 220 345, 290 348" fill="none" strokeLinecap="round" />
            <path className="ck ground2" d="M 110 354 L 150 353 M 200 354 L 236 353" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </defs>
    </svg>
  )
}

export function Crow({
  width = 260,
  variant = 'ink',
  className,
  ariaHidden = false,
}: {
  width?: number
  variant?: 'ink' | 'paper'
  className?: string
  ariaHidden?: boolean
}) {
  return (
    <span style={VARIANT_VARS[variant]}>
      <svg
        className={cn('crow-svg', className)}
        viewBox="40 10 300 360"
        width={width}
        height={(width * 360) / 300}
        role={ariaHidden ? undefined : 'img'}
        aria-hidden={ariaHidden || undefined}
        aria-label={ariaHidden ? undefined : 'Hand-drawn charcoal crow'}
      >
        <use href="#crow-art" />
      </svg>
    </span>
  )
}
