const path = require('path');
const { defineConfig } = require('vite');
const fs = require('fs');
const banner = require('vite-plugin-banner').default;
const cssInjectedByJsPlugin = require('vite-plugin-css-injected-by-js').default;

const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));

const getBanner = () => {
  return `
Litepicker v${pkg.version} (https://github.com/wakirin/Litepicker)
Package: ${pkg.name} (https://www.npmjs.com/package/litepicker)
License: ${pkg.license} (https://github.com/wakirin/Litepicker/blob/master/LICENCE.md)
Copyright 2019-${new Date().getFullYear()} Rinat G.
  `.trim();
};

module.exports = defineConfig(({ mode }) => {
  const isNoCss = mode === 'nocss';

  return {
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
        generateScopedName: '[local]',
      },
    },
    build: {
      lib: {
        entry: './src/index.ts',
        name: 'Litepicker',
        fileName: (format) => {
          if (format === 'umd') return 'litepicker.umd.min.js';
          if (format === 'es') return 'litepicker.es.min.js';
          if (format === 'cjs') return 'litepicker.commonjs2.min.js';
          if (format === 'iife') return 'litepicker.min.js';
          return `litepicker.${format}.min.js`;
        },
        formats: ['umd', 'es', 'cjs', 'iife'],
      },
      rollupOptions: {
        output: {
          exports: 'named',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name === 'style.css') return '../css/litepicker.css';
            return assetInfo.name || '';
          },
        },
      },
      outDir: isNoCss ? './dist/nocss' : './dist',
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        }
      },
      sourcemap: true,
      cssCodeSplit: isNoCss,
    },
    plugins: [
      !isNoCss && cssInjectedByJsPlugin({
        topExecutionPriority: true,
        injectCodeFunction: function (cssCode) {
          try {
            if (typeof document != 'undefined') {
              var element = document.createElement('style');
              element.innerHTML = cssCode;
              var parent = document.querySelector('head');
              var lastInsertedElement = window._lastElementInsertedByStyleLoader;
              if (!window.disableLitepickerStyles) {
                if (!lastInsertedElement) {
                  parent.insertBefore(element, parent.firstChild);
                } else if (lastInsertedElement.nextSibling) {
                  parent.insertBefore(element, lastInsertedElement.nextSibling);
                } else {
                  parent.appendChild(element);
                }
                window._lastElementInsertedByStyleLoader = element;
              }
            }
          } catch (e) {
            console.error('vite-plugin-css-injected-by-js', e);
          }
        }
      }),
      banner(getBanner()),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
  };
});
