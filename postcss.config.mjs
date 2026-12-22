export default {
  plugins: {
    "@tailwindcss/postcss": {
      content: [
          './Views/**/*.cshtml',
          './wwwroot/**/*.html',
          './wwwroot/js/*.js',
        ],
    },
  }
}