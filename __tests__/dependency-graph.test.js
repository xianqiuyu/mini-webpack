/**
 * @file dependency-graph.test.js - 依赖图测试
 */

import { describe, it, expect } from 'vitest';

describe('Dependency Graph', () => {
  describe('BFS 遍历', () => {
    it('should traverse in BFS order', () => {
      // 模拟依赖图
      const modules = {
        'entry.js': { dependencies: ['a.js', 'b.js'] },
        'a.js': { dependencies: ['c.js'] },
        'b.js': { dependencies: ['c.js'] },
        'c.js': { dependencies: [] },
      };

      const bfs = (entry) => {
        const result = [];
        const queue = [entry];
        const visited = new Set([entry]);

        while (queue.length > 0) {
          const current = queue.shift();
          result.push(current);

          const deps = modules[current]?.dependencies || [];
          for (const dep of deps) {
            if (!visited.has(dep)) {
              visited.add(dep);
              queue.push(dep);
            }
          }
        }

        return result;
      };

      const order = bfs('entry.js');
      
      // BFS 顺序：按层级遍历
      expect(order).toEqual(['entry.js', 'a.js', 'b.js', 'c.js']);
    });
  });

  describe('循环依赖检测', () => {
    it('should detect circular dependencies', () => {
      const modules = {
        'a.js': { dependencies: ['b.js'] },
        'b.js': { dependencies: ['c.js'] },
        'c.js': { dependencies: ['a.js'] }, // 循环
      };

      const detectCycles = (entry) => {
        const cycles = [];
        const visited = new Set();
        const stack = [];

        const dfs = (moduleId) => {
          if (stack.includes(moduleId)) {
            const cycleStart = stack.indexOf(moduleId);
            cycles.push([...stack.slice(cycleStart), moduleId]);
            return;
          }

          if (visited.has(moduleId)) return;

          visited.add(moduleId);
          stack.push(moduleId);

          const deps = modules[moduleId]?.dependencies || [];
          for (const dep of deps) {
            dfs(dep);
          }

          stack.pop();
        };

        dfs(entry);
        return cycles;
      };

      const cycles = detectCycles('a.js');
      expect(cycles.length).toBe(1);
      expect(cycles[0]).toEqual(['a.js', 'b.js', 'c.js', 'a.js']);
    });

    it('should handle no cycles', () => {
      const modules = {
        'a.js': { dependencies: ['b.js'] },
        'b.js': { dependencies: ['c.js'] },
        'c.js': { dependencies: [] },
      };

      const detectCycles = (entry) => {
        const cycles = [];
        const visited = new Set();
        const stack = [];

        const dfs = (moduleId) => {
          if (stack.includes(moduleId)) {
            const cycleStart = stack.indexOf(moduleId);
            cycles.push([...stack.slice(cycleStart), moduleId]);
            return;
          }

          if (visited.has(moduleId)) return;

          visited.add(moduleId);
          stack.push(moduleId);

          const deps = modules[moduleId]?.dependencies || [];
          for (const dep of deps) {
            dfs(dep);
          }

          stack.pop();
        };

        dfs(entry);
        return cycles;
      };

      const cycles = detectCycles('a.js');
      expect(cycles.length).toBe(0);
    });
  });

  describe('依赖映射', () => {
    it('should create dependency mapping', () => {
      const modules = [
        { id: '/src/index.js', dependencies: ['./a', './b'] },
        { id: '/src/a.js', dependencies: ['./c'] },
        { id: '/src/b.js', dependencies: [] },
        { id: '/src/c.js', dependencies: [] },
      ];

      const createMapping = (module, resolver) => {
        const mapping = {};
        for (const dep of module.dependencies) {
          mapping[dep] = resolver(module.id, dep);
        }
        return mapping;
      };

      const resolver = (from, request) => {
        const dir = from.substring(0, from.lastIndexOf('/'));
        return dir + '/' + request.replace('./', '') + '.js';
      };

      const mapping = createMapping(modules[0], resolver);
      
      expect(mapping).toEqual({
        './a': '/src/a.js',
        './b': '/src/b.js',
      });
    });
  });
});

describe('Generator', () => {
  describe('模块包装', () => {
    it('should wrap module code in function', () => {
      const wrapModule = (code) => {
        return `function(require, module, exports) {\n${code}\n}`;
      };

      const code = 'const foo = 1;\nmodule.exports = foo;';
      const wrapped = wrapModule(code);

      expect(wrapped).toContain('function(require, module, exports)');
      expect(wrapped).toContain('const foo = 1;');
      expect(wrapped).toContain('module.exports = foo;');
    });
  });

  describe('Bundle 生成', () => {
    it('should generate IIFE bundle', () => {
      const modules = [
        { id: 'entry.js', code: 'console.log("entry");', mapping: {} },
        { id: 'foo.js', code: 'module.exports = "foo";', mapping: {} },
      ];

      const generateBundle = (modules, entry) => {
        let modulesStr = '';
        for (const m of modules) {
          modulesStr += `"${m.id}": [function(require, module, exports) { ${m.code} }, ${JSON.stringify(m.mapping)}],\n`;
        }

        return `(function(modules) {
          var cache = {};
          function require(id) {
            if (cache[id]) return cache[id].exports;
            var module = cache[id] = { exports: {} };
            var [fn, mapping] = modules[id];
            fn(function(name) { return require(mapping[name]); }, module, module.exports);
            return module.exports;
          }
          return require("${entry}");
        })({${modulesStr}});`;
      };

      const bundle = generateBundle(modules, 'entry.js');

      expect(bundle).toContain('(function(modules)');
      expect(bundle).toContain('entry.js');
      expect(bundle).toContain('foo.js');
      expect(bundle).toContain('var cache = {}');
    });
  });
});
