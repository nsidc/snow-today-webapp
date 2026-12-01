// Generated using webpack-cli https://github.com/webpack/webpack-cli

const webpack = require('webpack');
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

const isProduction = process.env.NODE_ENV == 'production';

const stylesHandler = isProduction ? MiniCssExtractPlugin.loader : 'style-loader';


const config = {
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.min.js',
  },
  devtool: isProduction ? false : 'eval-source-map',
  devServer: isProduction ? {} : {
    open: true,
    // Enable "external" access (i.e. from outside Docker container)
    host: '0.0.0.0',
    port: 8080,
    // Resolve "Invalid Host header" error when running dev server in Docker
    allowedHosts: 'all',
    // Enable hot reloading over websocket port through Docker port map:
    //hot: true,
    hot: false,
    // Full reload the app instead of attempting to preserve state.
    // TODO: Enable hot reload once we figure out how to make it work with Jotai (Vite?)
    liveReload: true,
    client: {
      overlay: {
        // Don't display overlay for runtime errors; adding in 4.12.0
        // TODO: Remove!
        runtimeErrors: false,
      }
    },
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: 'index.html',
    }),
    new webpack.DefinePlugin({
      '__ENVIRONMENT__': JSON.stringify(process.env.NODE_ENV || 'development')
    }),
    // Simplify deployment by turning off JS chunking. Critical for delivering
    // the app over a CDN.
    new webpack.optimize.LimitChunkCountPlugin({
      maxChunks: 1,
    }),

    // Add your plugins here
    // Learn more about plugins from https://webpack.js.org/configuration/plugins/
  ],
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/i,
        loader: 'ts-loader',
        exclude: ['/node_modules/'],
      },
      {
        test: /\.s[ac]ss$/i,
        use: [stylesHandler, 'css-loader', 'postcss-loader', 'sass-loader'],
      },
      {
        test: /\.css$/i,
        use: [stylesHandler, 'css-loader', 'postcss-loader'],
      },
      {
        test: /\.(eot|svg|ttf|woff|woff2|png|jpg|gif)$/i,
        type: 'asset',
      },

      // Add your rules for custom modules here
      // Learn more about loaders from https://webpack.js.org/loaders/
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
    plugins: [new TsconfigPathsPlugin({})]
  },
  stats: {
    errorDetails: true,
  },
  watchOptions: {
    ignored: ['**/node_modules/**', '**/.git/**'],
  }
};

module.exports = () => {
    if (isProduction) {
      config.mode = 'production';
      config.plugins.push(new MiniCssExtractPlugin());
    } else {
      config.mode = 'development';
    }
    return config;
};
