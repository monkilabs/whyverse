import { coverageFrom } from '../../jest.coverage.cjs';

export default {
  displayName: 'story',
  preset: '../../jest.preset.cjs',
  transform: { '^.+\\.[tj]sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }] },
  // Nx's preset leaves out .tsx, and Jest then skips component tests without a word.
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../coverage/packages/story',
  collectCoverageFrom: coverageFrom(['src/**/*.{ts,tsx}'], {
    '**/testing/**': 'the test rig itself',
    '**/{request,navigation}.ts': 'next-intl setup: the build runs it for every page',
    '**/{site,Redirect}.tsx': 'route files: the build renders them, and the browser tests open them',
  }),
};
