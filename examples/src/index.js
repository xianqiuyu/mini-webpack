/**
 * 入口文件示例
 * 演示 Mini Webpack 的模块打包功能
 */

import { greet, farewell } from './greet.js';
import { add, subtract, multiply } from './math.js';
import config from './config.js';

// 使用导入的函数
console.log('='.repeat(50));
console.log('🎉 Mini Webpack 打包示例');
console.log('='.repeat(50));

// 问候
console.log('\n📣 问候语:');
console.log(greet('World'));
console.log(farewell('World'));

// 数学运算
console.log('\n🔢 数学运算:');
console.log(`10 + 5 = ${add(10, 5)}`);
console.log(`10 - 5 = ${subtract(10, 5)}`);
console.log(`10 * 5 = ${multiply(10, 5)}`);

// 配置
console.log('\n⚙️ 配置信息:');
console.log(`应用名称: ${config.name}`);
console.log(`版本: ${config.version}`);
console.log(`环境: ${config.env}`);

console.log('\n' + '='.repeat(50));
console.log('✅ 打包成功！所有模块正常工作');
console.log('='.repeat(50));
