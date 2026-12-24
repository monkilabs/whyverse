import { coverageFrom } from '../../jest.coverage.cjs';

export default {
  displayName: 'stage',
  preset: '../../jest.preset.cjs',
  transform: { '^.+\\.[tj]sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }] },
  // Nx's preset leaves out .tsx, and Jest then skips component tests without a word.
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../coverage/packages/stage',
  collectCoverageFrom: coverageFrom(['src/**/*.{ts,tsx}'], {
    '**/things/**': 'shaders and meshes: drawn by a graphics card, which Jest has not; make-stills.mjs photographs them',
    '**/StageView.tsx': 'the WebGL canvas itself, for the same reason; the browser tests run it',
    '**/{Light,Finish}.tsx': 'its lamps, mirrors and glow: they are drawn by a graphics card too',
    '**/{glsl,shader}.ts': 'what these are made of',
  }),
};
