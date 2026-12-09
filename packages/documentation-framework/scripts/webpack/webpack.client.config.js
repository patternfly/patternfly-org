const path = require('path');
const fs = require('fs');
const { merge } = require('webpack-merge');
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
const rspack = require('@rspack/core');
const baseConfig = require('./webpack.base.config');
const { getHtmlWebpackPlugins } = require('./getHtmlWebpackPlugins');

let pfDir;
try {
  pfDir = path.dirname(require.resolve('@patternfly/patternfly/package.json'));
}
catch {
  // Inside core workspace
  pfDir = path.join(process.cwd(), 'dist');
}
const staticDir = path.join(process.cwd(), 'static/');
// Don't include PatternFly styles twice
const reactCSSRegex = /(react-[\w-]+\/dist|react-styles\/css)\/.*\.css$/;
const reactJSRegex = /react-([^\\/]*)[\\/]dist[\\/].*\.js$/

const clientConfig = async (env, argv) => {
  const isProd = argv.mode === 'production';
  return {
    output: {
      path: argv.output ? path.resolve(argv.output) : path.resolve('public'),
      filename: 'js/[name].[contenthash].bundle.js'
    },
    devServer: {
      hot: true,
      historyApiFallback: true,
      compress: true,
      port: argv.port,
      client: {
        logging: 'info',
      },
      static: {}
    },
    optimization: {
      splitChunks: {
        chunks: 'all',
        // https://webpack.js.org/plugins/mini-css-extract-plugin/#extracting-all-css-in-a-single-file
        cacheGroups: {
          vendorStyles: {
            test: /[\\/]node_modules[\\/].*\.css$/,
            priority: 9
          },
          mainStyles: {
            test: /\.css$/,
            priority: 10
          },
          // This speeds up reloads 2x in React and doesn't affect org's reload times
          ...(!isProd && {
            reactPackage: {
              test: reactJSRegex,
              name(module, _chunks, cacheGroupKey) {
                const package = module.identifier().match(reactJSRegex)[1];
                return `${cacheGroupKey}-${package}`;
              },
              reuseExistingChunk: true,
              priority: 5
            },
          }),
          defaultVendors: {
            test: /[\\/]node_modules[\\/]/,
            enforce: true,
            reuseExistingChunk: true,
            priority: 3
          },
        },
      },
      minimize: isProd ? true : false,
      minimizer: [
        new rspack.SwcJsMinimizerRspackPlugin({
          // options
        }),
      ],
      runtimeChunk: 'single',
    },
    module: {
      rules: [
        {
          test: /\.css$/,
          exclude: (modulePath) => {
            // Exclude react-*/dist CSS files, but allow catalog-view-extension
            const pathStr = modulePath.toString();
            if (reactCSSRegex.test(pathStr)) {
              // Allow catalog-view-extension through (don't exclude it)
              if (pathStr.includes('react-catalog-view-extension/dist/css/')) {
                return false;
              }
              // Exclude other react-*/dist CSS files
              return true;
            }
            // Don't exclude files that don't match reactCSSRegex
            return false;
          },
          use: [
            {
              loader: rspack.CssExtractRspackPlugin.loader
            },
            {
              loader: 'css-loader'
            },
            {
              loader: 'postcss-loader',
              options: {
                postcssOptions: {
                  plugins: [
                    require('autoprefixer')()
                  ]
                }
              }
            }
          ]
        },
        {
          test: reactCSSRegex,
          exclude: /react-catalog-view-extension\/dist\/css\/.*\.css$/,
          use: require.resolve('./null-loader')
        },
      ]
    },
    plugins: [
      new rspack.DefinePlugin({
        'process.env.PRERENDER': false,
      }),
      new rspack.CssExtractRspackPlugin(!isProd ? {
        ignoreOrder: true // Suppress CSS order warnings in dev mode
      } : {
        filename: 'css/[name].[contenthash].css',
        chunkFilename: 'css/[name].[contenthash].css',
        ignoreOrder: true // Suppress CSS order warnings (Monaco vs highlight.js conflicts)
      }),
      new rspack.CopyRspackPlugin({
        patterns: [
          // versions.json will later be copied to the root www dir
          { from: path.join(__dirname, '../../versions.json'), to: 'versions.json' },
          { from: path.join(pfDir, 'assets/images/'), to: 'assets/images/' },
          { from: path.join(pfDir, 'assets/fonts/'), to: 'assets/fonts/' },
          ...(fs.existsSync(staticDir) ? [{ from: staticDir, to: '' }] : [])
        ]
      }),
      ...await getHtmlWebpackPlugins({ isProd, ...argv }), // Create an HTML page per route
      ...(env === 'analyze'
        ? [
          new BundleAnalyzerPlugin({
            generateStatsFile: true,
            statsFilename: 'webpack.stats.json'
          })
        ]
        : [])
    ]
  };
}

// https://webpack.js.org/configuration/configuration-types/#exporting-a-promise
module.exports = async (env = {}, argv) => merge(
  baseConfig(env, argv),
  await clientConfig(env, argv)
);
