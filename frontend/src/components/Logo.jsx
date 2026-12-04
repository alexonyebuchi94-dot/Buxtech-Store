export default function Logo({ size = 32 }) {
  // Rekdot's supplied identity: metallic R, integrated shopping cart and blue orbit.
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Rekdot"
    >
      <defs>
        <linearGradient id="rekdot-silver" x1="9" y1="5" x2="38" y2="43" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset=".48" stopColor="#D5DCE6" />
          <stop offset="1" stopColor="#8794A7" />
        </linearGradient>
        <linearGradient id="rekdot-blue" x1="4" y1="35" x2="44" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#064BFF" />
          <stop offset=".55" stopColor="#087CFF" />
          <stop offset="1" stopColor="#21C5FF" />
        </linearGradient>
      </defs>
      <path d="M7.2 34.6C12.8 21.2 27.7 9.3 42 10.3" stroke="url(#rekdot-blue)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M5.4 29.5C4.7 35.8 11.2 40.1 19.4 39.3" stroke="url(#rekdot-blue)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 7.2H27.1C34.5 7.2 39 11.1 39 17.5C39 22.2 36.4 25.5 31.7 27L39.8 40.8H29.2L22.5 28.5H20.3V40.8H11V7.2Z" fill="url(#rekdot-silver)" />
      <path d="M20.3 15.1V21.2H26.6C28.8 21.2 29.9 20.2 29.9 18.2C29.9 16.2 28.8 15.1 26.6 15.1H20.3Z" fill="#111A29" />
      <path d="M16.8 14.4L19.2 14.4L20.5 17.2H30.7L28.9 22.3H22.2" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="25.2" r="1.7" fill="#FFFFFF" />
      <circle cx="28.2" cy="25.2" r="1.7" fill="#FFFFFF" />
      <path d="M8.4 36.8C15.4 28.3 29.6 17.4 41.5 17.4" stroke="url(#rekdot-blue)" strokeWidth="1.3" strokeLinecap="round" opacity=".9" />
    </svg>
  )
}
