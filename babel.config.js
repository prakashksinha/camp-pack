// babel.config.js (root)
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "expo-router/babel",                           // required by Expo Router
      ["module-resolver", {
        extensions: [".tsx", ".ts", ".js", ".json"],
        alias: {
          "@": "./",                                 // lets you use "@/..."
          "@components": "./components",             // optional convenience
          "@app": "./app"
        }
      }],
    ],
  };
};
