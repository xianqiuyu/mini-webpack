/**
 * @file parser.test.js - 解析器测试
 */

import { describe, it, expect } from 'vitest';

describe('Parser', () => {
  describe('依赖提取', () => {
    it('should extract import dependencies', () => {
      // 模拟 AST 遍历逻辑
      const extractDependencies = (code) => {
        const deps = [];
        
        // 简单的正则匹配（实际使用 AST）
        const importRegex = /import\s+.*\s+from\s+['"](.+)['"]/g;
        let match;
        while ((match = importRegex.exec(code)) !== null) {
          deps.push(match[1]);
        }
        
        const requireRegex = /require\s*\(\s*['"](.+)['"]\s*\)/g;
        while ((match = requireRegex.exec(code)) !== null) {
          deps.push(match[1]);
        }
        
        return deps;
      };

      const code1 = `
        import foo from './foo';
        import { bar } from './bar';
      `;
      expect(extractDependencies(code1)).toEqual(['./foo', './bar']);

      const code2 = `
        const foo = require('./foo');
        const bar = require('./bar');
      `;
      expect(extractDependencies(code2)).toEqual(['./foo', './bar']);
    });

    it('should handle mixed imports', () => {
      const extractDependencies = (code) => {
        const deps = [];
        
        const importRegex = /import\s+.*\s+from\s+['"](.+)['"]/g;
        let match;
        while ((match = importRegex.exec(code)) !== null) {
          deps.push(match[1]);
        }
        
        const requireRegex = /require\s*\(\s*['"](.+)['"]\s*\)/g;
        while ((match = requireRegex.exec(code)) !== null) {
          deps.push(match[1]);
        }
        
        return deps;
      };

      const code = `
        import foo from './foo';
        const bar = require('./bar');
      `;
      expect(extractDependencies(code)).toEqual(['./foo', './bar']);
    });
  });

  describe('路径解析', () => {
    it('should resolve relative paths', () => {
      const resolvePath = (from, request) => {
        if (request.startsWith('./')) {
          const dir = from.substring(0, from.lastIndexOf('/'));
          return dir + request.substring(1);
        }
        if (request.startsWith('../')) {
          const parts = from.split('/');
          parts.pop(); // 移除文件名
          parts.pop(); // 移除当前目录
          return parts.join('/') + request.substring(2);
        }
        return request;
      };

      expect(resolvePath('/src/index.js', './foo'))
        .toBe('/src/foo');
      
      expect(resolvePath('/src/utils/index.js', '../foo'))
        .toBe('/src/foo');
    });
  });
});

describe('Loader', () => {
  describe('CSS Loader', () => {
    it('should convert CSS to JS module', () => {
      const cssLoader = (source) => {
        const escaped = source
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'")
          .replace(/\n/g, '\\n');
        
        return `module.exports = '${escaped}';`;
      };

      const css = '.app { color: red; }';
      const result = cssLoader(css);
      
      expect(result).toContain('module.exports');
      expect(result).toContain('.app');
      expect(result).toContain('color: red');
    });

    it('should escape special characters', () => {
      const cssLoader = (source) => {
        const escaped = source
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'")
          .replace(/\n/g, '\\n');
        
        return `module.exports = '${escaped}';`;
      };

      const css = "content: '\\e001';";
      const result = cssLoader(css);
      
      expect(result).toContain('\\\\e001');
    });
  });

  describe('JSON Loader', () => {
    it('should convert JSON to JS module', () => {
      const jsonLoader = (source) => {
        JSON.parse(source); // 验证 JSON
        return `module.exports = ${source};`;
      };

      const json = '{"name": "test", "version": "1.0.0"}';
      const result = jsonLoader(json);
      
      expect(result).toBe('module.exports = {"name": "test", "version": "1.0.0"};');
    });

    it('should throw on invalid JSON', () => {
      const jsonLoader = (source) => {
        JSON.parse(source);
        return `module.exports = ${source};`;
      };

      expect(() => jsonLoader('{ invalid }')).toThrow();
    });
  });

  describe('Loader 链', () => {
    it('should execute loaders from right to left', () => {
      const loaders = [
        (code) => code + ' /* loader1 */',
        (code) => code + ' /* loader2 */',
        (code) => code + ' /* loader3 */',
      ];

      let result = 'source';
      
      // 从右到左执行
      for (let i = loaders.length - 1; i >= 0; i--) {
        result = loaders[i](result);
      }

      expect(result).toBe('source /* loader3 */ /* loader2 */ /* loader1 */');
    });
  });
});
