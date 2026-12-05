import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#09090B",
          borderRadius: 40,
          border: "4px solid #27272A",
        }}
      >
        <svg
          width="116"
          height="116"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12.5 10.5H10.5C8.567 10.5 7 12.067 7 14V18C7 19.933 8.567 21.5 10.5 21.5H12.5"
            stroke="#FAFAFA"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M19.5 10.5H21.5C23.433 10.5 25 12.067 25 14V18C25 19.933 23.433 21.5 21.5 21.5H19.5"
            stroke="#FAFAFA"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M17.2 8.5L12.6 16.4H16.2L14.8 23.5L19.4 15.6H15.8L17.2 8.5Z"
            fill="#00A859"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
