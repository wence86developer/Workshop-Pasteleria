/**
 * CRACO Configuration
 *
 * react-scripts 5.0.1 natively loads postcss.config.js (Tailwind CSS + Autoprefixer).
 */
module.exports = {
  style: {
    postcss: {
      mode: "file",
    },
  },
  jest: {
    configure: {
      moduleNameMapper: {
        "^react-router/dom$": "<rootDir>/node_modules/react-router/dist/development/dom-export.js",
      },
    },
  },
};
