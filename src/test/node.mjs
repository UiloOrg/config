export const defineNodeTestConfig = (options = {}) => ({
  ...options,
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    ...(options.test ?? {}),
  },
});
