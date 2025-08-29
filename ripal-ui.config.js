const config = {
    appName: "Nasi Goreng Master",
    // baseUrl: "http://10.9.100.116:9999",
    baseUrl: "https://nasgormaster.domcloud.dev",
    // baseUrl: "https://takotoko.com",
    appLangs: {
        default: null,
        en: require('./lang/en.json')
    },
    colors: {
        primary: "#3B82F6",
        transparent: "#ffffff00",
        white: "#fff",
        background: "#eef1f9",
        whatsapp: "#25D366",
        slate: {
            100: "#F1F5F9",200: "#E2E8F0",300: "#CBD5E1",
            400: "#94A3B8",500: "#64748B",600: "#475569",
            700: "#334155",800: "#1E293B",900: "#0F172A",
        },
        green: {
            100: "#DCFCE7",200: "#BBF7D0",300: "#86EFAC ",
            400: "#4ADE7F",500: "#22C55E",600: "#16A34A",
            700: "#15803D",800: "#166534",900: "#14532D",
        },
        orange: {
            100: "#FFEDD5",200: "#FED7AA",300: "#FDBA74",
            400: "#FB923C",500: "#F87316",600: "#EA580C",
            700: "#C2410C",800: "#9A3412",900: "#7C2D12",
        },
        purple: {
            100: "#F3E8FF",200: "#E9D5FF",300: "#D8B4FE",
            400: "#C084FC",500: "#A855F7",600: "#9333EA",
            700: "#7E22CE",800: "#6B21A8",900: "#581C87",
        },
        blue: {
            100: "#D8EAFE",200: "#BFD8FE",300: "#94C5FD",
            400: "#60A5FA",500: "#3B82F6",600: "#2563EB",
            700: "#1D4ED8",800: "#1E41AF",900: "#1E3A8A",
        },
        red: {
            100: "#FEE2E2",200: "#FECACA",300: "#FCA5A5",
            400: "#F87171",500: "#EF4444",600: "#DC2626",
            700: "#B91C1C",800: "#991B1B",900: "#7F1D1D",
        },
        lime: {
            100: "#ECFCCB",200: "#D9F99D",300: "#BEF264",
            400: "#A3E635",500: "#84CC16",600: "#65A30D",
            700: "#4D7C0F",800: "#3F6212",900: "#365314",
        },
        yellow: {
            100: "#FEF9C3",200: "#FEF08A",300: "#FDE047",
            400: "#FACC15",500: "#EAB308",600: "#CA8A04",
            700: "#A16207",800: "#854D0E",900: "#713F12",
        }
    }
}

export default config
