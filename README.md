# 📦 Mini Webpack

<p align="center">
  <img src="https://img.shields.io/badge/Webpack-Module%20Bundler-8DD6F9?style=for-the-badge&logo=webpack" alt="Webpack">
  <img src="https://img.shields.io/badge/Babel-AST%20Parser-F9DC3E?style=for-the-badge&logo=babel" alt="Babel">
  <img src="https://img.shields.io/badge/Plugin-Tapable%20Hooks-764ABC?style=for-the-badge" alt="Plugin">
</p>

> 🔬 从零实现一个简易版 Webpack，深入理解模块打包原理、Loader 机制、Plugin 系统

## ✨ 特性

- 📊 **依赖图构建** - 递归分析模块依赖关系
- 🔄 **代码转换** - 使用 Babel 解析 AST，转换 ES6+
- 🔌 **Loader 机制** - 支持自定义 Loader 转换文件
- 🎯 **Plugin 系统** - 基于 Tapable 思想的生命周期钩子
- 📝 **详细注释** - 每行代码都有清晰的注释说明

## 🏗️ 项目结构

```
mini-webpack/
├── src/
│   ├── index.js           # 入口，导出 miniWebpack 函数
│   ├── compiler.js         # 编译器核心，管理整个编译流程
│   ├── parser.js           # 模块解析器，使用 Babel 解析 AST
│   ├── dependency-graph.js # 依赖图构建
│   ├── generator.js        # 代码生成器，生成最终 bundle
│   ├── config.js           # 默认配置
│   │
│   ├── loaders/            # 内置 Loader
│   │   ├── css-loader.js      # CSS 转 JS
│   │   └── json-loader.js     # JSON 处理
│   │
│   └── plugins/            # 内置 Plugin
│       ├── html-plugin.js     # 生成 HTML
│       └── clean-plugin.js    # 清理目录
│
├── examples/               # 示例
│   ├── src/                   # 示例源码
│   └── run.js                 # 运行示例
│
└── __tests__/             # 测试
```

## 🧠 核心原理

### 1️⃣ 打包流程

```mermaid
graph LR
    A[入口文件] --> B[解析模块]
    B --> C[提取依赖]
    C --> D[递归处理]
    D --> E[构建依赖图]
    E --> F[生成代码]
    F --> G[输出文件]
```

### 2️⃣ 模块解析（Parser）

使用 Babel 解析 JavaScript 为 AST（抽象语法树）：

```javascript
// 原始代码
import foo from './foo';
const bar = require('./bar');

// AST 节点
{
  type: 'ImportDeclaration',
  source: { value: './foo' }
}
{
  type: 'CallExpression',
  callee: { name: 'require' },
  arguments: [{ value: './bar' }]
}
```

### 3️⃣ 依赖图（Dependency Graph）

使用广度优先搜索（BFS）遍历所有模块：

```
         entry.js
        /        \
     a.js        b.js
       \         /
        common.js

依赖图：
[
  { id: 'entry.js', dependencies: ['./a.js', './b.js'] },
  { id: 'a.js', dependencies: ['./common.js'] },
  { id: 'b.js', dependencies: ['./common.js'] },
  { id: 'common.js', dependencies: [] }
]
```

### 4️⃣ 代码生成（Generator）

将依赖图转换为可执行的打包代码：

```javascript
// 打包后的代码结构
(function(modules) {
  var installedModules = {};
  
  function __webpack_require__(moduleId) {
    // 检查缓存
    if (installedModules[moduleId]) {
      return installedModules[moduleId].exports;
    }
    
    // 创建模块
    var module = installedModules[moduleId] = {
      exports: {}
    };
    
    // 执行模块
    modules[moduleId](require, module, module.exports);
    
    return module.exports;
  }
  
  return __webpack_require__('./entry.js');
})({
  './entry.js': function(require, module, exports) { ... },
  './a.js': function(require, module, exports) { ... },
});
```

### 5️⃣ Loader 机制

Loader 用于转换非 JS 文件：

```javascript
// css-loader 简化实现
function cssLoader(source) {
  // 将 CSS 转换为 JS 模块
  return `
    const css = '${source.replace(/'/g, "\\'")}';
    module.exports = css;
  `;
}
```

**Loader 执行顺序：从右到左**

```javascript
module: {
  rules: [
    {
      test: /\.css$/,
      use: ['style-loader', 'css-loader']
      // 执行顺序: css-loader → style-loader
    }
  ]
}
```

### 6️⃣ Plugin 系统

Plugin 基于 Tapable 钩子系统：

```javascript
class MyPlugin {
  apply(compiler) {
    // 在 emit 钩子中注册回调
    compiler.hooks.emit.tap('MyPlugin', (compiler) => {
      console.log('即将输出文件');
      // 可以修改 compiler.assets
    });
  }
}
```

**生命周期钩子：**

```
entryOption → beforeRun → run → beforeCompile → compile
     ↓
   make → afterCompile → emit → afterEmit → done
```

## 📖 快速开始

### 安装依赖

```bash
npm install
```

### 运行示例

```bash
npm run example
```

### 运行测试

```bash
npm test
```

## 💡 使用示例

### 基础使用

```javascript
import miniWebpack from 'mini-webpack';

miniWebpack({
  entry: './src/index.js',
  output: {
    path: './dist',
    filename: 'bundle.js'
  }
});
```

### 使用 Loader

```javascript
miniWebpack({
  entry: './src/index.js',
  output: {
    path: './dist',
    filename: 'bundle.js'
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [cssLoader]
      }
    ]
  }
});
```

### 使用 Plugin

```javascript
import HtmlPlugin from './src/plugins/html-plugin.js';
import CleanPlugin from './src/plugins/clean-plugin.js';

miniWebpack({
  entry: './src/index.js',
  output: {
    path: './dist',
    filename: 'bundle.js'
  },
  plugins: [
    new CleanPlugin(),
    new HtmlPlugin({ title: 'My App' })
  ]
});
```

## 🔍 源码解读

### Compiler - 编译器核心

```javascript
class Compiler {
  constructor(options) {
    this.options = options;
    
    // 生命周期钩子
    this.hooks = {
      beforeRun: new Hook(),
      run: new Hook(),
      emit: new Hook(),
      done: new Hook(),
    };
  }

  run() {
    // 1. 触发 beforeRun
    this.hooks.beforeRun.call(this);
    
    // 2. 构建依赖图
    const graph = buildDependencyGraph(entry);
    
    // 3. 生成代码
    const code = generateBundle(graph);
    
    // 4. 触发 emit
    this.hooks.emit.call(this);
    
    // 5. 写入文件
    fs.writeFileSync(outputPath, code);
    
    // 6. 触发 done
    this.hooks.done.call(this);
  }
}
```

### Parser - 模块解析

```javascript
function parseModule(filePath) {
  // 1. 读取文件
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // 2. 解析为 AST
  const ast = babelParser.parse(content, {
    sourceType: 'module'
  });
  
  // 3. 遍历 AST，提取依赖
  const dependencies = [];
  traverse(ast, {
    ImportDeclaration({ node }) {
      dependencies.push(node.source.value);
    }
  });
  
  // 4. 转换代码
  const { code } = babel.transformFromAstSync(ast, content, {
    presets: ['@babel/preset-env']
  });
  
  return { filePath, dependencies, code };
}
```

## 🆚 与真实 Webpack 的区别

| 特性 | Mini Webpack | Webpack |
|------|--------------|---------|
| 依赖解析 | ✅ 基础实现 | ✅ 完整实现 |
| Loader | ✅ 简化版 | ✅ 完整支持 |
| Plugin | ✅ 简化版 | ✅ Tapable 系统 |
| Code Splitting | ❌ | ✅ |
| Tree Shaking | ❌ | ✅ |
| HMR | ❌ | ✅ |
| Source Map | ❌ | ✅ |
| 缓存优化 | ❌ | ✅ |

## 📚 学习资源

- [Webpack 官方文档](https://webpack.js.org/)
- [从零实现 Webpack](https://github.com/nicholascloud/build-your-own-webpack)
- [Webpack 源码分析](https://github.com/webpack/webpack)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT

---

<p align="center">
  <strong>⭐ 如果这个项目对你有帮助，请给一个 Star！</strong>
</p>
