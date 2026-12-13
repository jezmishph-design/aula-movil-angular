const webpack = require('@nativescript/webpack');
module.exports = (env) => {
  webpack.init(env);
  // Resuelve @import también en el CSS encapsulado de los componentes.
  webpack.chainWebpack(config => {
    const options = config.module.rule('scss').uses.get('postcss-loader').get('options');
    config.module.rule('css|component').use('postcss-loader').loader('postcss-loader').options(options);
  });
  return webpack.resolveConfig();
};
