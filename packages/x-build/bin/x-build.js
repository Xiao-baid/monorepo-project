#!/usr/bin/env node
// 这是nodejs脚本
const { program } = require('commander');
const { build } = require('../lib/build');
const chalk = require('chalk');
const path = require('path');
const fs = require('fs');

// 获取当前工作目录
const cwd = process.cwd();

// 检查是否存在配置文件
let configPath = path.join(cwd, 'x-build.config.js');
let config = {};

if (fs.existsSync(configPath)) {
  config = require(configPath);
}

// 定义命令行参数
program
  .option('-w, --watch', '使用监听模式')
  .option('-m, --minify', '压缩代码')
  .option('-c, --config <path>', '指定配置文件路径')
  .option('-o, --output <path>', '指定输出目录')
  .parse(process.argv);

const options = program.opts();

// 如果指定了配置文件，则覆盖默认配置
if (options.config) {
  const customConfigPath = path.resolve(cwd, options.config);
  if (fs.existsSync(customConfigPath)) {
    config = require(customConfigPath);
  } else {
    console.error(chalk.red(`错误：找不到配置文件 ${customConfigPath}`));
    process.exit(1);
  }
}

// 合并命令行参数与配置文件
const buildOptions = {
  ...config,
  watch: options.watch || config.watch,
  minify: options.minify || config.minify,
  output: options.output || config.output
};

// 执行构建
console.log(chalk.blue(`x-build: 开始构建...`));

build(buildOptions)
  .then(() => {
    if (!buildOptions.watch) {
      console.log(chalk.green(`x-build: 构建成功完成!`));
    } else {
      console.log(chalk.yellow(`x-build: 监听文件变化中...`));
    }
  })
  .catch(err => {
    console.error(chalk.red(`x-build: 构建失败!`));
    console.error(err);
    process.exit(1);
  });
