import { nodeResolve } from '@rollup/plugin-node-resolve';

const input = 'dist/esm/index.js';

export default [
  {
    input,
    plugins: [nodeResolve()],
    external: ['@capacitor/core'],
    output: {
      file: 'dist/plugin.js',
      format: 'iife',
      name: 'capacitorAdmobPlus',
      globals: { '@capacitor/core': 'capacitorExports' },
      sourcemap: true,
      inlineDynamicImports: true,
    },
  },
  {
    input,
    external: ['@capacitor/core', '@capgo/capacitor-native-surface'],
    output: {
      file: 'dist/plugin.cjs.js',
      format: 'cjs',
      sourcemap: true,
      inlineDynamicImports: true,
    },
  },
];
