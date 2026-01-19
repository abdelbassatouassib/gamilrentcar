/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./pages/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./layouts/**/*.{js,ts,jsx,tsx}",
        "./contexts/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#fcf9e9',
                    100: '#f8f0c5',
                    200: '#f2e190',
                    300: '#ebcc56',
                    400: '#e5b62b', // Main Gold
                    500: '#d99f18',
                    600: '#be8011', // Darker Gold (to replace red-600)
                    700: '#995e0f',
                    800: '#7e4b14',
                    900: '#6b3f16',
                    950: '#3d2109',
                }
            }
        },
    },
    plugins: [
        require('tailwindcss-animate')
    ],
}
