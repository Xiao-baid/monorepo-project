const path = require('path');
const { MonorepoPathResolverPlugin } = require('../../plugins/monorepo-path-resolver-plugin');

module.exports = {
  entry: './src/index.ts',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'index.js',
    library: {
      type: 'commonjs2'
    },
    clean: true
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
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
  plugins: [
    // 添加monorepo路径解析插件
    new MonorepoPathResolverPlugin({
      // 配置需要解析的包路径
      packages: {
        '@monorepo/b-sdk': path.resolve(__dirname, '../b-sdk/src')
      }
    })
  ],
  // 设置target为node以确保正确的输出
  target: 'node',
  // 输出更详细的错误信息
  stats: 'verbose',
  // 开发模式下生成sourcemap
  devtool: 'source-map'
};
