import { coverageFrom } from '../../jest.coverage.cjs';

export default {
  displayName: 'learning',
  preset: '../../jest.preset.cjs',
  transform: { '^.+\\.[tj]sx?$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }] },
  // Nx's preset leaves out .tsx, and Jest then skips component tests without a word.
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../../coverage/packages/learning',
  collectCoverageFrom: coverageFrom(['src/**/*.{ts,tsx}']),
};
