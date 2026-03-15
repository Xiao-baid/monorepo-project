/**
 * Monorepo路径解析插件
 * 用于解析monorepo中子项目之间的源码引用
 */

class MonorepoPathResolverPlugin {
  /**
   * @param {Object} options - 插件配置项
   * @param {Object} options.packages - 包名到路径的映射，如: {'@monorepo/b-sdk': '/path/to/b-sdk/src'}
   */
  constructor(options) {
    this.options = options || {};
    // {'@monorepo/b-sdk': 'packages/b-sdk/src'}
    this.packages = this.options.packages || {};

    // 打印配置的路径映射
    console.log('MonorepoPathResolverPlugin 路径映射配置:');
    for (const [packageName, packagePath] of Object.entries(this.packages)) {
      console.log(`  ${packageName} => ${packagePath} (${typeof packagePath})`);
    }
  }

  /**
   * 应用插件
   * @param {Object} compiler - webpack编译器实例
   */
  apply(compiler) {
    // 注册解析器钩子  Webpack初始化模块工厂时                    NormalModuleFactory 实例   解析模块路径、生成模块的核心服务
    compiler.hooks.normalModuleFactory.tap('MonorepoPathResolverPlugin', (factory) => {
      // 覆盖默认的模块解析逻辑   beforeResolve代表Webpack 开始解析模块路径之前         
      //  data是模块解析描述对象 request：import 原始字符串（如 @monorepo/b-sdk） 
      //                      context：解析上下文（当前文件所在目录）
      //                      contextInfo：上下文信息
      factory.hooks.beforeResolve.tap('MonorepoPathResolverPlugin', (data) => {
        if (!data.request) {
          return;
        }

        // 检查是否是需要处理的包
        for (const [packageName, packagePath] of Object.entries(this.packages)) {
          // 完全匹配包名
          if (data.request === packageName) {
            const originalRequest = data.request;
            // 将包名解析为绝对路径
            data.request = `${packagePath}/index`;
            console.log(`路径解析: ${originalRequest} => ${data.request}`);
            break;
          }

          // 匹配子路径, 例如: @monorepo/b-sdk/utils
          // startsWith代表前面匹配上
          if (data.request.startsWith(`${packageName}/`)) {
            // 因为有/   所以要加1 才能去除/   取出剩余的子路径
            const subPath = data.request.slice(packageName.length + 1);
            const originalRequest = data.request;
            data.request = `${packagePath}/${subPath}`;
            console.log(`路径解析: ${originalRequest} => ${data.request}`);
            break;
          }
        }

        // 在bailing钩子中返回undefined或true表示继续处理
        return;
      });
    });

    // 输出插件信息      compile是在 Webpack 刚启动编译流程，在创建完 Compilation 实例之后，开始真正编译之前
    compiler.hooks.compile.tap('MonorepoPathResolverPlugin', () => {
      console.log('MonorepoPathResolverPlugin: 正在解析monorepo包路径...');
      console.log('已配置的包:', Object.keys(this.packages));
    });
  }
}

module.exports = { MonorepoPathResolverPlugin };
