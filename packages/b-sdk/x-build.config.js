const path = require('path');

module.exports = {
  input: path.resolve(__dirname, 'src/index.ts'),
  output: path.resolve(__dirname, 'dist'),
  minify: process.env.NODE_ENV === 'production',
  // 其他自定义配置
  banner: '/* B-SDK v1.0.0 */'
};
