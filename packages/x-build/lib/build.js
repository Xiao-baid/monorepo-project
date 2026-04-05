/**
 * x-build 构建实现
 */
const path = require('path');
const fs = require('fs');
const { rollup } = require('rollup');
const typescript = require('rollup-plugin-typescript2');
const { terser } = require('rollup-plugin-terser');
const chalk = require('chalk');

/**
 * 执行构建
 * @param {Object} options - 构建选项
 * @returns {Promise} - 构建结果Promise
 */
async function build(options = {}) {
  // 获取当前工作目录
  const cwd = process.cwd();

  // 读取package.json
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    throw new Error('找不到package.json文件');
  }

  const pkg = require(pkgPath);

  // 获取输入输出配置
  const inputFile = options.input || path.join(cwd, 'src/index.ts');
  const outputDir = options.output || path.join(cwd, 'dist');

  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 读取tsconfig.json
  const tsconfigPath = path.join(cwd, 'tsconfig.json');
  const tsconfig = fs.existsSync(tsconfigPath) ? tsconfigPath : undefined;

  // 配置插件
  const plugins = [
    typescript({
      tsconfig,
      tsconfigOverride: {
        compilerOptions: {
          declaration: true,
          declarationDir: outputDir
        }
      }
    })
  ];

  // 如果需要压缩，添加terser插件
  if (options.minify) {
    plugins.push(terser());
  }

  try {
    // 创建bundle
    const bundle = await rollup({
      input: inputFile,
      plugins, // 插件（TS、压缩）
      //依赖不打包
      external: Object.keys(pkg.dependencies || {}).concat(Object.keys(pkg.peerDependencies || {}))
    });

    // 共享的输出配置
    const cjsOutputOptions = {
      file: path.join(outputDir, 'index.js'),
      format: 'cjs',
      exports: 'named',
      sourcemap: true,
      banner: options.banner || undefined
    };

    const esmOutputOptions = {
      file: path.join(outputDir, 'index.esm.js'),
      format: 'esm',
      sourcemap: true,
      banner: options.banner || undefined
    };

    // 输出CJS格式
    await bundle.write(cjsOutputOptions);

    // 输出ESM格式
    await bundle.write(esmOutputOptions);

    // 关闭bundle释放资源
    await bundle.close();

    // 监听模式
    if (options.watch) {
      console.log(chalk.yellow('设置文件监听中...'));

      // 简单的文件监听实现
      const { watch } = require('fs');
      const srcDir = path.join(cwd, 'src');

      // 防抖定时器和构建锁，防止并发构建导致竞态条件
      let debounceTimer = null;
      let isBuilding = false;

      watch(srcDir, { recursive: true }, (eventType, filename) => {
        if (!filename) return;

        // 使用防抖，避免单次文件保存触发多次构建
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }

        debounceTimer = setTimeout(async () => {
          // 如果正在构建中，跳过本次构建
          if (isBuilding) {
            console.log(chalk.yellow('构建进行中，跳过本次触发'));
            return;
          }

          isBuilding = true;
          console.log(chalk.blue(`检测到文件变更: ${filename}`));
          try {
            // 创建新bundle
            const newBundle = await rollup({
              input: inputFile,
              plugins,
              external: Object.keys(pkg.dependencies || {}).concat(Object.keys(pkg.peerDependencies || {}))
            });

            // 输出CJS格式
            await newBundle.write(cjsOutputOptions);

            // 输出ESM格式
            await newBundle.write(esmOutputOptions);

            // 关闭bundle释放资源
            await newBundle.close();

            console.log(chalk.green('重新构建成功'));
          } catch (error) {
            console.error(chalk.red('重新构建失败:'), error);
          } finally {
            isBuilding = false;
          }
        }, 200);
      });
    }

    return bundle;
  } catch (error) {
    console.error(chalk.red('构建过程中发生错误:'));
    console.error(error);
    throw error;
  }
}

module.exports = { build };
