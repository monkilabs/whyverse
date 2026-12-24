import { coverageFrom } from '../../jest.coverage.cjs';

export default {
  displayName: 'universe',
  preset: '../../jest.preset.cjs',
  // tsconfig.spec.json says why it is not tsconfig.json.
  transform: { '^.+\\.[tj]sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }] },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../coverage/apps/universe',
  collectCoverageFrom: coverageFrom(['src/**/*.{ts,tsx}'], {
    '**/{scenes,home-scene}.tsx': 'shaders and meshes: drawn by a graphics card, which Jest has not; make-stills.mjs photographs them',
    '**/scene/**': 'the parts that a scene is built from, for the same reason',
    '**/testing.tsx': 'a helper of the tests',
    '**/app/**': 'route files: one line each, and the build renders every one of them',
  }),
};
