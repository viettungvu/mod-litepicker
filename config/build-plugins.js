const { build } = require('vite');
const path = require('path');
const fs = require('fs');
const bannerPlugin = require('vite-plugin-banner').default;
const cssInjectedByJsPlugin = require('vite-plugin-css-injected-by-js').default;

const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json'), 'utf-8'));

const getBanner = () => {
  return `
Litepicker v${pkg.version} (https://github.com/wakirin/Litepicker)
Package: ${pkg.name} (https://www.npmjs.com/package/litepicker)
License: ${pkg.license} (https://github.com/wakirin/Litepicker/blob/master/LICENCE.md)
Copyright 2019-${new Date().getFullYear()} Rinat G.
  `.trim();
};

const plugins = {
  keyboardnav: 'src/plugins/keyboardnav/index.js',
  mobilefriendly: 'src/plugins/mobilefriendly/index.js',
  ranges: 'src/plugins/ranges/index.js',
  multiselect: 'src/plugins/multiselect/index.js',
};

async function buildAll() {
  for (const [name, entry] of Object.entries(plugins)) {
    console.log(`Building plugin: ${name}...`);
    await build({
      build: {
        lib: {
          entry: path.resolve(__dirname, '../', entry),
          name: 'LitepickerPlugin',
          formats: ['iife'],
        },
        rollupOptions: {
          output: {
            entryFileNames: `plugins/${name}.min.js`,
            extend: true,
          },
        },
        outDir: path.resolve(__dirname, '../dist'),
        emptyOutDir: false,
        minify: 'terser',
        terserOptions: {
            compress: {
              drop_console: true,
              drop_debugger: true,
            }
        },
      },
      plugins: [
        cssInjectedByJsPlugin({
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
        bannerPlugin(getBanner()),
      ],
      configFile: false,
    });
  }
}

buildAll().catch(err => {
  console.error(err);
  process.exit(1);
});
