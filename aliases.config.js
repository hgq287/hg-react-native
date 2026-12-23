// Single source of truth for path aliases used by Babel and Jest.
// Keep tsconfig.json paths aligned with this list.
const aliases = {
  '@assets': './assets',
  '@src': './src',
  '@app': './src/app',
  '@core': './src/core',
  '@shared': './src/shared',
  '@features': './src/features',
  '@navigation': './src/navigation',
  '@redux': './src/redux',
  '@hooks': './src/hooks',
  '@types': './src/types',
};

function toJestModuleNameMapper() {
  const mapper = {};
  for (const [alias, target] of Object.entries(aliases)) {
    const cleanTarget = target.replace(/^\.\//, '');
    mapper[`^${alias}$`] = `<rootDir>/${cleanTarget}/index.ts`;
    mapper[`^${alias}/(.*)$`] = `<rootDir>/${cleanTarget}/$1`;
  }
  return mapper;
}

module.exports = {
  aliases,
  toJestModuleNameMapper,
};
