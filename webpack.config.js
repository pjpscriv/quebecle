const path = require('path');

module.exports = {
  mode: 'production',
  entry: './ts/main.ts',
  devtool: 'source-map',
  output: {
    filename: 'script.js',
    path: path.resolve(__dirname, 'js')
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: ['.ts', '.js']
  }
};