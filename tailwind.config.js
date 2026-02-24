/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{html,ts}', './src/app/**/*.html',],
    safelist: [
        'border-termo-cell-border',
        'bg-termo-correct',
        'bg-termo-present',
        'bg-termo-absent',
        'bg-termo-reused',
        'text-termo-accent',
        'scale-105',
        'cell-flip',
    ],
    theme: {
        extend: {
            colors: {
                'termo-bg': '#f5ebe0',
                'termo-correct': '#acc59d',
                'termo-present': '#dad061',
                'termo-absent': '#998f7e',
                'termo-reused': '#edab8b',
                'termo-accent': '#4a443a',
                'termo-border': '#c4b9a8',
                'termo-cell-border': '#665b49',
            }
        },
    },
    plugins: [],
}
